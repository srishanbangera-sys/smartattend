import React, { useState } from 'react';
import { RoleSelector } from './components/RoleSelector';
import { Layout } from './components/Layout';
import { PrincipalDashboard } from './components/dashboards/PrincipalDashboard';
import { HODDashboard } from './components/dashboards/HODDashboard';
import { TeacherDashboard } from './components/dashboards/TeacherDashboard';
import { StudentDashboard } from './components/dashboards/StudentDashboard';
import { Button } from './components/ui/button';
import { useAppData } from './hooks/useAppData';
import { AlertCircle } from 'lucide-react';
import { User } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeSection, setActiveSection] = useState('dashboard');
  
  const appData = useAppData(currentUser);

  const handleRoleSelect = (user: User) => {
    setCurrentUser(user);
    setActiveSection('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveSection('dashboard');
  };

  const handleSectionChange = (section: string) => {
    setActiveSection(section);
  };

  if (!currentUser) {
    return <RoleSelector onRoleSelect={handleRoleSelect} />;
  }

  // Show error state if there's a critical error
  if (appData.error && !appData.users.length && !appData.loading.users) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="text-red-500">
            <AlertCircle className="h-16 w-16 mx-auto mb-4" />
          </div>
          <h2 className="text-2xl font-bold">Unable to Load Application</h2>
          <p className="text-muted-foreground max-w-md">
            There was an error connecting to the server. Please check your internet connection and try again.
          </p>
          <Button onClick={() => window.location.reload()} variant="outline">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const renderDashboard = () => {
    switch (currentUser.role) {
      case 'principal':
        return (
          <PrincipalDashboard 
            currentUser={currentUser} 
            activeSection={activeSection}
            appData={appData}
          />
        );
      case 'hod':
        return (
          <HODDashboard 
            currentUser={currentUser} 
            activeSection={activeSection}
            appData={appData}
          />
        );
      case 'teacher':
        return (
          <TeacherDashboard 
            currentUser={currentUser} 
            activeSection={activeSection}
            appData={appData}
          />
        );
      case 'student':
        return (
          <StudentDashboard 
            currentUser={currentUser} 
            activeSection={activeSection}
            appData={appData}
          />
        );
      default:
        return (
          <div className="p-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold mb-2">Unknown Role</h2>
              <p className="text-muted-foreground">
                Your account role is not recognized. Please contact the administrator.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <Layout
      currentUser={currentUser}
      onLogout={handleLogout}
      activeSection={activeSection}
      onSectionChange={handleSectionChange}
    >
      {renderDashboard()}
    </Layout>
  );
}