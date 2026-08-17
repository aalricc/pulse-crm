import Link from "next/link";
import { format } from "date-fns";
import {
  Users,
  UserPlus,
  Briefcase,
  CheckSquare,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { getDashboardData } from "@/services/dashboard";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const data = await getDashboardData(session.user.businessId);

  const kpis = [
    {
      label: "Total customers",
      value: data.totalCustomers,
      icon: Users,
    },
    {
      label: "New this month",
      value: data.newCustomersThisMonth,
      icon: UserPlus,
    },
    {
      label: "Active opportunities",
      value: data.activeOpportunities,
      icon: Briefcase,
    },
    {
      label: "Open follow-ups",
      value: data.openTasks,
      icon: CheckSquare,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={`Overview for ${session.user.businessName}`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label}>
              <CardContent className="flex items-center gap-4 p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm text-slate-500">{kpi.label}</div>
                  <div className="text-2xl font-semibold text-slate-900">
                    {kpi.value}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pipeline summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.pipelineSummary.length === 0 ? (
              <p className="text-sm text-slate-500">No pipeline stages yet.</p>
            ) : (
              data.pipelineSummary.map((stage) => (
                <div
                  key={stage.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: stage.color }}
                    />
                    <span className="text-sm font-medium text-slate-800">
                      {stage.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-500">
                    <span>{stage.count} deals</span>
                    <span className="font-medium text-slate-800">
                      {formatCurrency(stage.value)}
                    </span>
                  </div>
                </div>
              ))
            )}
            <Link
              href="/pipeline"
              className="inline-block text-sm font-medium text-teal-700 hover:underline"
            >
              Open pipeline →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming follow-ups</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.upcomingFollowUps.length === 0 ? (
              <p className="text-sm text-slate-500">No upcoming tasks.</p>
            ) : (
              data.upcomingFollowUps.map((task) => {
                const overdue =
                  task.dueAt &&
                  task.dueAt < new Date() &&
                  task.status !== "COMPLETED";
                return (
                  <div
                    key={task.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-900">
                        {task.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {task.customer?.fullName || "No customer"}
                        {task.assignedTo ? ` · ${task.assignedTo.name}` : ""}
                      </div>
                    </div>
                    <div className="text-right">
                      {task.dueAt ? (
                        <Badge
                          className={
                            overdue
                              ? "bg-red-50 text-red-700"
                              : "bg-slate-100 text-slate-700"
                          }
                        >
                          {format(task.dueAt, "MMM d")}
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}
            <Link
              href="/tasks"
              className="inline-block text-sm font-medium text-teal-700 hover:underline"
            >
              View all tasks →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recently contacted</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.recentlyContacted.length === 0 ? (
              <p className="text-sm text-slate-500">
                No recent customer contact yet.
              </p>
            ) : (
              data.recentlyContacted.map((c) => (
                <Link
                  key={c.id}
                  href={`/customers/${c.id}`}
                  className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 hover:bg-slate-50"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      {c.fullName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {c.company?.name || "No company"}
                    </div>
                  </div>
                  <div className="text-xs text-slate-500">
                    {c.lastInteractionAt
                      ? format(c.lastInteractionAt, "MMM d, yyyy")
                      : "—"}
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent interactions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.recentInteractions.length === 0 ? (
              <p className="text-sm text-slate-500">No interactions logged.</p>
            ) : (
              data.recentInteractions.map((i) => (
                <div
                  key={i.id}
                  className="rounded-lg border border-slate-100 px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-medium text-slate-900">
                      {i.title}
                    </div>
                    <Badge
                      style={{
                        backgroundColor: `${i.type.color}22`,
                        color: i.type.color,
                      }}
                    >
                      {i.type.name}
                    </Badge>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    <Link
                      href={`/customers/${i.customer.id}`}
                      className="hover:underline"
                    >
                      {i.customer.fullName}
                    </Link>
                    {" · "}
                    {format(i.occurredAt, "MMM d, h:mm a")}
                    {" · "}
                    {i.createdBy.name}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
