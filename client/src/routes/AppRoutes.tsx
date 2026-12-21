import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { SignInPage } from '../features/auth/SignInPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { LeadsPage } from '../features/crm/LeadsPage';
import { CustomersPage } from '../features/customers/CustomersPage';
import { QuotationsPage } from '../features/quotations/QuotationsPage';
import { ProjectsPage } from '../features/projects/ProjectsPage';
import { ProcurementPage } from '../features/procurement/ProcurementPage';
import { InvoicesPage } from '../features/invoices/InvoicesPage';
import { FinancePage } from '../features/finance/FinancePage';
import { AnalyticsReportsPage } from '../features/reports/AnalyticsReportsPage';
import { RolesPermissionsPage } from '../features/settings/RolesPermissionsPage';
import { CalendarFollowUpsPage } from '../features/crm/CalendarFollowUpsPage';
import { DailyProgressPage } from '../features/projects/DailyProgressPage';
import { InventoryPage } from '../features/procurement/InventoryPage';
import { VendorsPage } from '../features/procurement/VendorsPage';
import { HrPayrollPage } from '../features/hr/HrPayrollPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/sign-in" element={<SignInPage />} />

      <Route
        path="/dashboard"
        element={
          <AppShell section="Workspace" title="Executive Dashboard" moduleCode="dashboard">
            <DashboardPage />
          </AppShell>
        }
      />
      <Route
        path="/leads"
        element={
          <AppShell section="Workspace" title="Leads & CRM" moduleCode="leads">
            <LeadsPage />
          </AppShell>
        }
      />
      <Route
        path="/customers"
        element={
          <AppShell section="Workspace" title="Customers" moduleCode="customers">
            <CustomersPage />
          </AppShell>
        }
      />
      <Route
        path="/quotations"
        element={
          <AppShell section="Workspace" title="Deals & Quotations" moduleCode="quotations">
            <QuotationsPage />
          </AppShell>
        }
      />
      <Route
        path="/calendar"
        element={
          <AppShell section="Workspace" title="Calendar & Follow-ups" moduleCode="calendar">
            <CalendarFollowUpsPage />
          </AppShell>
        }
      />
      <Route
        path="/projects"
        element={
          <AppShell section="Operations" title="Projects & Budgets" moduleCode="projects">
            <ProjectsPage />
          </AppShell>
        }
      />
      <Route
        path="/daily-progress"
        element={
          <AppShell section="Operations" title="Daily Progress Reports" moduleCode="daily-progress">
            <DailyProgressPage />
          </AppShell>
        }
      />
      <Route
        path="/procurement"
        element={
          <AppShell section="Operations" title="Procurement & Inventory" moduleCode="procurement">
            <ProcurementPage />
          </AppShell>
        }
      />
      <Route
        path="/inventory"
        element={
          <AppShell section="Operations" title="Inventory & Stores" moduleCode="inventory">
            <InventoryPage />
          </AppShell>
        }
      />
      <Route
        path="/vendors"
        element={
          <AppShell section="Operations" title="Vendors & Contractors" moduleCode="vendors">
            <VendorsPage />
          </AppShell>
        }
      />
      <Route
        path="/invoices"
        element={
          <AppShell section="Finance" title="Invoices & Payments" moduleCode="invoices">
            <InvoicesPage />
          </AppShell>
        }
      />
      <Route
        path="/finance"
        element={
          <AppShell section="Finance" title="Ledgers & Accounting" moduleCode="accounting">
            <FinancePage />
          </AppShell>
        }
      />
      <Route
        path="/hr"
        element={
          <AppShell section="Management" title="Payroll & HR" moduleCode="hr">
            <HrPayrollPage />
          </AppShell>
        }
      />
      <Route
        path="/reports"
        element={
          <AppShell section="Management" title="Analytics & Reports" moduleCode="reports">
            <AnalyticsReportsPage />
          </AppShell>
        }
      />
      <Route
        path="/roles"
        element={
          <AppShell section="Management" title="Roles & Permissions" moduleCode="roles">
            <RolesPermissionsPage />
          </AppShell>
        }
      />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
