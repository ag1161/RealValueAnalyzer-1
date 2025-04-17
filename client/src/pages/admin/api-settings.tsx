import React from "react";
import { ApiStatusChecker } from "@/components/admin/api-status-checker";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export default function ApiSettingsPage() {
  return (
    <DashboardLayout>
      <div className="container mx-auto py-6 space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">API Settings</h1>
          <p className="text-gray-500">
            Manage and monitor external API integrations for the platform
          </p>
        </div>

        <div className="grid md:grid-cols-1 gap-6">
          <ApiStatusChecker />
        </div>
      </div>
    </DashboardLayout>
  );
}