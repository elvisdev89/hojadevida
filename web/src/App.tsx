import { Route, Routes } from 'react-router'
import { GuestRoute } from './auth/GuestRoute.tsx'
import { ProtectedRoute } from './auth/ProtectedRoute.tsx'
import HomePage from './pages/HomePage.tsx'
import LoginPage from './pages/LoginPage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import RegisterPage from './pages/RegisterPage.tsx'
import AppLayout from './components/AppLayout.tsx'
import ProfilePage from './pages/ProfilePage.tsx'
import EducationCreatePage from './pages/educations/EducationCreatePage.tsx'
import EducationEditPage from './pages/educations/EducationEditPage.tsx'
import EducationsPage from './pages/educations/EducationsPage.tsx'
import WorkExperienceCreatePage from './pages/workExperiences/WorkExperienceCreatePage.tsx'
import WorkExperienceEditPage from './pages/workExperiences/WorkExperienceEditPage.tsx'
import WorkExperiencesPage from './pages/workExperiences/WorkExperiencesPage.tsx'
import ReferenceCreatePage from './pages/references/ReferenceCreatePage.tsx'
import ReferenceEditPage from './pages/references/ReferenceEditPage.tsx'
import ReferencesPage from './pages/references/ReferencesPage.tsx'
import SkillCreatePage from './pages/skills/SkillCreatePage.tsx'
import SkillEditPage from './pages/skills/SkillEditPage.tsx'
import SkillsPage from './pages/skills/SkillsPage.tsx'
import CourseCreatePage from './pages/courses/CourseCreatePage.tsx'
import CourseEditPage from './pages/courses/CourseEditPage.tsx'
import CoursesPage from './pages/courses/CoursesPage.tsx'
import UserLanguageCreatePage from './pages/languages/UserLanguageCreatePage.tsx'
import UserLanguageEditPage from './pages/languages/UserLanguageEditPage.tsx'
import UserLanguagesPage from './pages/languages/UserLanguagesPage.tsx'

function App() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/educations" element={<EducationsPage />} />
          <Route path="/educations/new" element={<EducationCreatePage />} />
          <Route path="/educations/:id/edit" element={<EducationEditPage />} />
          <Route path="/work-experiences" element={<WorkExperiencesPage />} />
          <Route
            path="/work-experiences/new"
            element={<WorkExperienceCreatePage />}
          />
          <Route
            path="/work-experiences/:id/edit"
            element={<WorkExperienceEditPage />}
          />
          <Route path="/references" element={<ReferencesPage />} />
          <Route path="/references/new" element={<ReferenceCreatePage />} />
          <Route path="/references/:id/edit" element={<ReferenceEditPage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/skills/new" element={<SkillCreatePage />} />
          <Route path="/skills/:id/edit" element={<SkillEditPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/new" element={<CourseCreatePage />} />
          <Route path="/courses/:id/edit" element={<CourseEditPage />} />
          <Route path="/languages" element={<UserLanguagesPage />} />
          <Route path="/languages/new" element={<UserLanguageCreatePage />} />
          <Route
            path="/languages/:id/edit"
            element={<UserLanguageEditPage />}
          />
        </Route>
      </Route>

      <Route element={<GuestRoute />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
