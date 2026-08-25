import { localStore } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export class SalaryService {

  // ─── STRICT: Only SUPER_ADMIN can access salary ───────────────────────────
  static _assertAdmin(role) {
    if (role !== 'SUPER_ADMIN') {
      const err = new Error('Forbidden: Salary information is restricted to Super Admin only');
      err.statusCode = 403;
      throw err;
    }
  }

  // ─── Calculate component amount from rules ────────────────────────────────
  static _calcAmount(comp, monthlyWage, basicSalaryAmount) {
    if (comp.calculation_type === 'FIXED') {
      return Number(comp.fixed_amount) || 0;
    }
    if (comp.calculation_type === 'PERCENTAGE') {
      const base = comp.percentage_base === 'BASIC_SALARY'
        ? basicSalaryAmount
        : monthlyWage;
      return (Number(comp.percentage_value) / 100) * base;
    }
    return 0;
  }

  // ─── GET salary structure for an employee ────────────────────────────────
  static getSalary(employeeId, requestingRole) {
    this._assertAdmin(requestingRole);

    const emp = localStore.tables.employees.find(e => e.id === employeeId);
    if (!emp) { const err = new Error('Employee not found'); err.statusCode = 404; throw err; }

    const structure = localStore.tables.salary_structures.find(s => s.employee_id === employeeId);
    const components = structure
      ? localStore.tables.salary_components.filter(c => c.salary_structure_id === structure.id)
      : [];

    return { structure: structure || null, components };
  }

  // ─── CREATE or UPDATE salary structure ───────────────────────────────────
  static saveSalary(employeeId, payload, requestingRole) {
    this._assertAdmin(requestingRole);

    const emp = localStore.tables.employees.find(e => e.id === employeeId);
    if (!emp) { const err = new Error('Employee not found'); err.statusCode = 404; throw err; }

    const {
      monthlyWage, wageType = 'Fixed Wage',
      pfRate = 12.00, professionalTax = 200.00, tdsPercentage = 0.00,
      components = [], effectiveFrom
    } = payload;

    if (!monthlyWage || monthlyWage <= 0) {
      const err = new Error('Monthly wage must be a positive number'); err.statusCode = 400; throw err;
    }

    const now = new Date().toISOString();
    let structure = localStore.tables.salary_structures.find(s => s.employee_id === employeeId);

    if (structure) {
      // Update existing
      structure.wage_type        = wageType;
      structure.monthly_wage     = Number(monthlyWage);
      structure.yearly_wage      = Number(monthlyWage) * 12;
      structure.pf_rate          = Number(pfRate);
      structure.professional_tax = Number(professionalTax);
      structure.tds_percentage   = Number(tdsPercentage);
      structure.effective_from   = effectiveFrom || structure.effective_from;
      structure.updated_at       = now;

      // Remove old components and recreate
      localStore.tables.salary_components = localStore.tables.salary_components.filter(
        c => c.salary_structure_id !== structure.id
      );
    } else {
      // Create new
      structure = {
        id: uuidv4(),
        employee_id: employeeId,
        wage_type: wageType,
        monthly_wage: Number(monthlyWage),
        yearly_wage: Number(monthlyWage) * 12,
        pf_rate: Number(pfRate),
        professional_tax: Number(professionalTax),
        tds_percentage: Number(tdsPercentage),
        effective_from: effectiveFrom || new Date().toISOString().split('T')[0],
        created_at: now,
        updated_at: now
      };
      localStore.tables.salary_structures.push(structure);
    }

    // Recalculate and save components
    let basicSalaryAmount = 0;
    const newComponents = [];

    for (const comp of components) {
      // Basic Salary must be calculated first so HRA can reference it
      if (comp.name === 'Basic Salary' || comp.percentage_base === 'MONTHLY_WAGE') {
        basicSalaryAmount = this._calcAmount(comp, Number(monthlyWage), 0);
      }
    }

    for (const comp of components) {
      const calculated = this._calcAmount(comp, Number(monthlyWage), basicSalaryAmount);
      newComponents.push({
        id: uuidv4(),
        salary_structure_id: structure.id,
        name: comp.name,
        calculation_type: comp.calculationType || comp.calculation_type || 'FIXED',
        percentage_value: comp.percentageValue || comp.percentage_value || null,
        percentage_base: comp.percentageBase || comp.percentage_base || null,
        fixed_amount: comp.fixedAmount || comp.fixed_amount || null,
        calculated_amount: Number(calculated.toFixed(2)),
        is_taxable: comp.isTaxable !== undefined ? comp.isTaxable : true
      });
    }

    // Validate: total components <= monthly wage
    const totalComponents = newComponents.reduce((sum, c) => sum + c.calculated_amount, 0);
    if (totalComponents > Number(monthlyWage) * 1.5) {
      const err = new Error(`Component total (₹${totalComponents.toFixed(0)}) significantly exceeds monthly wage (₹${monthlyWage}). Please review.`);
      err.statusCode = 400;
      throw err;
    }

    localStore.tables.salary_components.push(...newComponents);
    localStore.save();

    return { structure, components: newComponents };
  }
}
