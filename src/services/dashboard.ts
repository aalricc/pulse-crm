import { prisma } from "@/lib/prisma";
import { startOfMonth, subMonths, format } from "date-fns";

export async function getDashboardData(businessId: string) {
  const now = new Date();
  const monthStart = startOfMonth(now);

  const [
    totalCustomers,
    newCustomersThisMonth,
    activeOpportunities,
    openTasks,
    recentlyContacted,
    recentInteractions,
    upcomingFollowUps,
    stages,
  ] = await Promise.all([
    prisma.customer.count({ where: { businessId } }),
    prisma.customer.count({
      where: { businessId, createdAt: { gte: monthStart } },
    }),
    prisma.opportunity.count({
      where: {
        businessId,
        stage: { isWon: false, isLost: false },
      },
    }),
    prisma.task.count({
      where: { businessId, status: { not: "COMPLETED" } },
    }),
    prisma.customer.findMany({
      where: { businessId, lastInteractionAt: { not: null } },
      orderBy: { lastInteractionAt: "desc" },
      take: 5,
      include: { status: true, company: true },
    }),
    prisma.interaction.findMany({
      where: { businessId },
      orderBy: { occurredAt: "desc" },
      take: 8,
      include: {
        type: true,
        customer: { select: { id: true, fullName: true } },
        createdBy: { select: { name: true } },
      },
    }),
    prisma.task.findMany({
      where: {
        businessId,
        status: { not: "COMPLETED" },
        dueAt: { not: null },
      },
      orderBy: { dueAt: "asc" },
      take: 8,
      include: {
        customer: { select: { id: true, fullName: true } },
        assignedTo: { select: { name: true } },
      },
    }),
    prisma.pipelineStage.findMany({
      where: { businessId },
      orderBy: { order: "asc" },
      include: {
        _count: { select: { opportunities: true } },
        opportunities: { select: { value: true } },
      },
    }),
  ]);

  const pipelineSummary = stages.map((s) => ({
    id: s.id,
    name: s.name,
    color: s.color,
    count: s._count.opportunities,
    value: s.opportunities.reduce(
      (sum, o) => sum + (o.value ? Number(o.value) : 0),
      0
    ),
    isWon: s.isWon,
    isLost: s.isLost,
  }));

  return {
    totalCustomers,
    newCustomersThisMonth,
    activeOpportunities,
    openTasks,
    recentlyContacted,
    recentInteractions,
    upcomingFollowUps,
    pipelineSummary,
  };
}

export async function getReportsData(businessId: string) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) =>
    startOfMonth(subMonths(now, 5 - i))
  );

  const customers = await prisma.customer.findMany({
    where: { businessId, createdAt: { gte: months[0] } },
    select: { createdAt: true },
  });

  const newCustomersOverTime = months.map((m) => {
    const next = startOfMonth(subMonths(m, -1));
    const count = customers.filter(
      (c) => c.createdAt >= m && c.createdAt < next
    ).length;
    return { month: format(m, "MMM yyyy"), count };
  });

  const totalCustomers = await prisma.customer.count({ where: { businessId } });
  const stages = await prisma.pipelineStage.findMany({
    where: { businessId },
    orderBy: { order: "asc" },
    include: {
      opportunities: { select: { value: true } },
      _count: { select: { opportunities: true } },
    },
  });

  const opportunitiesByStage = stages.map((s) => ({
    name: s.name,
    count: s._count.opportunities,
    value: s.opportunities.reduce(
      (sum, o) => sum + (o.value ? Number(o.value) : 0),
      0
    ),
    isWon: s.isWon,
    isLost: s.isLost,
  }));

  const won = stages.filter((s) => s.isWon);
  const lost = stages.filter((s) => s.isLost);
  const wonCount = won.reduce((n, s) => n + s._count.opportunities, 0);
  const lostCount = lost.reduce((n, s) => n + s._count.opportunities, 0);
  const salesValue = won.reduce(
    (sum, s) =>
      sum +
      s.opportunities.reduce(
        (inner, o) => inner + (o.value ? Number(o.value) : 0),
        0
      ),
    0
  );

  const interactions = await prisma.interaction.findMany({
    where: { businessId, occurredAt: { gte: months[0] } },
    select: { occurredAt: true },
  });
  const interactionVolume = months.map((m) => {
    const next = startOfMonth(subMonths(m, -1));
    const count = interactions.filter(
      (i) => i.occurredAt >= m && i.occurredAt < next
    ).length;
    return { month: format(m, "MMM yyyy"), count };
  });

  const [completedTasks, overdueTasks, openTasks] = await Promise.all([
    prisma.task.count({
      where: { businessId, status: "COMPLETED" },
    }),
    prisma.task.count({
      where: {
        businessId,
        status: { not: "COMPLETED" },
        dueAt: { lt: now },
      },
    }),
    prisma.task.count({
      where: { businessId, status: { not: "COMPLETED" } },
    }),
  ]);

  return {
    newCustomersOverTime,
    totalCustomers,
    opportunitiesByStage,
    wonLost: { won: wonCount, lost: lostCount },
    salesValue,
    interactionVolume,
    tasks: { completed: completedTasks, overdue: overdueTasks, open: openTasks },
  };
}

export async function globalSearch(businessId: string, q: string) {
  if (!q.trim()) {
    return { customers: [], companies: [], opportunities: [], interactions: [] };
  }

  const [customers, companies, opportunities, interactions] = await Promise.all([
    prisma.customer.findMany({
      where: {
        businessId,
        OR: [
          { fullName: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
          { phone: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 10,
      include: { status: true, company: true },
    }),
    prisma.company.findMany({
      where: {
        businessId,
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { industry: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 10,
    }),
    prisma.opportunity.findMany({
      where: {
        businessId,
        title: { contains: q, mode: "insensitive" },
      },
      take: 10,
      include: { stage: true, customer: true },
    }),
    prisma.interaction.findMany({
      where: {
        businessId,
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 10,
      include: { type: true, customer: true },
    }),
  ]);

  return { customers, companies, opportunities, interactions };
}
