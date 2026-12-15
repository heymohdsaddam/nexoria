import { ChartNoAxesColumn, LayoutDashboard, Settings } from "lucide-react";

export const dashboardNav = [
  {
    label: "Dashboard",
    to: "/dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Overview",
    to: "/dashboard/overview",
    icon: ChartNoAxesColumn,
  },
  {
    label: "Settings",
    to: "/dashboard/settings",
    icon: Settings,
  },
];
