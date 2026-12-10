import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { DashboardPage } from './pages/DashboardPage';
import { DepartmentsPage } from './pages/DepartmentsPage';
import { DesignationsPage } from './pages/DesignationsPage';
import { HolidaysPage } from './pages/HolidaysPage';
import { LeaveApprovalsPage } from './pages/LeaveApprovalsPage';
import { MyLeavePage } from './pages/MyLeavePage';
import { LoginPage } from './pages/LoginPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { TagsPage } from './pages/TagsPage';
import { TeamsPage } from './pages/TeamsPage';
import { SkillsPage } from './pages/SkillsPage';
import { LocationsPage } from './pages/LocationsPage';
import { VendorsPage } from './pages/VendorsPage';
import { ProductsPage } from './pages/ProductsPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { FaqsPage } from './pages/FaqsPage';
import { MilestonesPage } from './pages/MilestonesPage';
import { RisksPage } from './pages/RisksPage';
import { ProjectDocumentsPage } from './pages/ProjectDocumentsPage';
import { TimeEntriesPage } from './pages/TimeEntriesPage';
import { SprintsPage } from './pages/SprintsPage';
import { MeetingsPage } from './pages/MeetingsPage';
import { ChecklistItemsPage } from './pages/ChecklistItemsPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { DecisionsPage } from './pages/DecisionsPage';
import { ReleasesPage } from './pages/ReleasesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { TasksPage } from './pages/TasksPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:projectId" element={<TasksPage />} />
                <Route path="/holidays" element={<HolidaysPage />} />
                <Route path="/leave" element={<MyLeavePage />} />
                <Route path="/leave/approvals" element={<LeaveApprovalsPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/departments" element={<DepartmentsPage />} />
                <Route path="/designations" element={<DesignationsPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/tags" element={<TagsPage />} />
                <Route path="/teams" element={<TeamsPage />} />
                <Route path="/skills" element={<SkillsPage />} />
                <Route path="/locations" element={<LocationsPage />} />
                <Route path="/vendors" element={<VendorsPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/announcements" element={<AnnouncementsPage />} />
                <Route path="/faqs" element={<FaqsPage />} />
                <Route path="/projects/:projectId/milestones" element={<MilestonesPage />} />
                <Route path="/projects/:projectId/risks" element={<RisksPage />} />
                <Route path="/projects/:projectId/documents" element={<ProjectDocumentsPage />} />
                <Route path="/projects/:projectId/time-entries" element={<TimeEntriesPage />} />
                <Route path="/projects/:projectId/sprints" element={<SprintsPage />} />
                <Route path="/projects/:projectId/meetings" element={<MeetingsPage />} />
                <Route path="/projects/:projectId/checklist-items" element={<ChecklistItemsPage />} />
                <Route path="/projects/:projectId/expenses" element={<ExpensesPage />} />
                <Route path="/projects/:projectId/decisions" element={<DecisionsPage />} />
                <Route path="/projects/:projectId/releases" element={<ReleasesPage />} />
              </Route>
            </Route>
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
