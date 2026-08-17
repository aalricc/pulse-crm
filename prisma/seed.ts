import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedBusinessDefaults } from "../src/lib/business-defaults";

const prisma = new PrismaClient();

async function main() {
  if (process.env.SEED_DEMO !== "true") {
    console.log("Skipping demo seed (set SEED_DEMO=true to enable)");
    return;
  }

  const email = "admin@demo.crm";
  const existing = await prisma.user.findFirst({ where: { email } });
  if (existing) {
    console.log("Demo data already exists");
    return;
  }

  const passwordHash = await bcrypt.hash("password123", 10);

  const business = await prisma.business.create({
    data: {
      name: "Northwind Renovations",
      email: "hello@northwind.demo",
      phone: "+1 555 0100",
      currency: "USD",
      timezone: "America/New_York",
    },
  });

  await seedBusinessDefaults(business.id);

  const admin = await prisma.user.create({
    data: {
      businessId: business.id,
      email,
      name: "Alex Admin",
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const manager = await prisma.user.create({
    data: {
      businessId: business.id,
      email: "manager@demo.crm",
      name: "Morgan Manager",
      passwordHash,
      role: Role.MANAGER,
    },
  });

  const staff = await prisma.user.create({
    data: {
      businessId: business.id,
      email: "staff@demo.crm",
      name: "Sam Staff",
      passwordHash,
      role: Role.STAFF,
    },
  });

  const statuses = await prisma.customerStatus.findMany({
    where: { businessId: business.id },
  });
  const tags = await prisma.tag.findMany({ where: { businessId: business.id } });
  const types = await prisma.interactionType.findMany({
    where: { businessId: business.id },
  });
  const stages = await prisma.pipelineStage.findMany({
    where: { businessId: business.id },
    orderBy: { order: "asc" },
  });

  const lead = statuses.find((s) => s.name === "Lead")!;
  const active = statuses.find((s) => s.name === "Active")!;
  const vip = statuses.find((s) => s.name === "VIP")!;

  await prisma.customFieldDefinition.createMany({
    data: [
      {
        businessId: business.id,
        entityType: "CUSTOMER",
        key: "property_type",
        label: "Property Type",
        fieldType: "DROPDOWN",
        options: ["Apartment", "House", "Commercial"],
        order: 0,
      },
      {
        businessId: business.id,
        entityType: "CUSTOMER",
        key: "budget",
        label: "Budget",
        fieldType: "CURRENCY",
        order: 1,
      },
      {
        businessId: business.id,
        entityType: "COMPANY",
        key: "account_tier",
        label: "Account Tier",
        fieldType: "DROPDOWN",
        options: ["Standard", "Preferred", "Enterprise"],
        order: 0,
      },
    ],
  });

  const acme = await prisma.company.create({
    data: {
      businessId: business.id,
      name: "Acme Properties",
      industry: "Real Estate",
      website: "https://acme.example",
      email: "contact@acme.example",
      phone: "+1 555 0200",
      address: "120 Market St",
      notes: "Portfolio of mid-size residential renovations.",
      tags: {
        create: [{ tagId: tags.find((t) => t.name === "High Value")!.id }],
      },
    },
  });

  const bright = await prisma.company.create({
    data: {
      businessId: business.id,
      name: "Bright Homes LLC",
      industry: "Homebuilding",
      website: "https://brighthomes.example",
      phone: "+1 555 0300",
    },
  });

  const c1 = await prisma.customer.create({
    data: {
      businessId: business.id,
      fullName: "Jordan Lee",
      email: "jordan@acme.example",
      phone: "+1 555 1111",
      jobTitle: "Project Manager",
      source: "Referral",
      companyId: acme.id,
      statusId: active.id,
      notes: "Prefers morning calls.",
      lastInteractionAt: new Date(),
      nextFollowUpAt: new Date(Date.now() + 3 * 86400000),
      tags: {
        create: [
          { tagId: tags.find((t) => t.name === "VIP")!.id },
          { tagId: tags.find((t) => t.name === "Follow Up")!.id },
        ],
      },
    },
  });

  const c2 = await prisma.customer.create({
    data: {
      businessId: business.id,
      fullName: "Taylor Kim",
      email: "taylor@brighthomes.example",
      phone: "+1 555 2222",
      jobTitle: "Owner",
      source: "Website",
      companyId: bright.id,
      statusId: lead.id,
      tags: {
        create: [{ tagId: tags.find((t) => t.name === "New Lead")!.id }],
      },
    },
  });

  const c3 = await prisma.customer.create({
    data: {
      businessId: business.id,
      fullName: "Casey Nguyen",
      email: "casey@example.com",
      phone: "+1 555 3333",
      source: "Trade show",
      statusId: vip.id,
      lastInteractionAt: new Date(Date.now() - 2 * 86400000),
    },
  });

  const call = types.find((t) => t.name === "Call")!;
  const emailType = types.find((t) => t.name === "Email")!;
  const meeting = types.find((t) => t.name === "Meeting")!;

  await prisma.interaction.createMany({
    data: [
      {
        businessId: business.id,
        customerId: c1.id,
        companyId: acme.id,
        typeId: call.id,
        title: "Kickoff call",
        description: "Discussed kitchen remodel scope.",
        outcome: "Send proposal",
        createdById: admin.id,
        occurredAt: new Date(Date.now() - 86400000),
      },
      {
        businessId: business.id,
        customerId: c1.id,
        companyId: acme.id,
        typeId: emailType.id,
        title: "Sent estimate",
        description: "Emailed preliminary budget ranges.",
        createdById: manager.id,
        occurredAt: new Date(Date.now() - 3600000),
      },
      {
        businessId: business.id,
        customerId: c2.id,
        companyId: bright.id,
        typeId: meeting.id,
        title: "Site walkthrough",
        description: "Visited townhome unit for bath remodel.",
        createdById: staff.id,
        occurredAt: new Date(Date.now() - 4 * 86400000),
      },
      {
        businessId: business.id,
        customerId: c3.id,
        typeId: call.id,
        title: "Intro call",
        description: "Qualified budget and timeline.",
        outcome: "Schedule proposal meeting",
        createdById: staff.id,
        occurredAt: new Date(Date.now() - 2 * 86400000),
      },
    ],
  });

  await prisma.opportunity.createMany({
    data: [
      {
        businessId: business.id,
        title: "Kitchen remodel — Acme #12",
        value: 48000,
        stageId: stages.find((s) => s.name === "Proposal Sent")!.id,
        customerId: c1.id,
        companyId: acme.id,
        assignedToId: manager.id,
        expectedCloseAt: new Date(Date.now() + 20 * 86400000),
      },
      {
        businessId: business.id,
        title: "Bath renovation — Bright Homes",
        value: 22000,
        stageId: stages.find((s) => s.name === "Qualified")!.id,
        customerId: c2.id,
        companyId: bright.id,
        assignedToId: staff.id,
        expectedCloseAt: new Date(Date.now() + 35 * 86400000),
      },
      {
        businessId: business.id,
        title: "VIP whole-home refresh",
        value: 120000,
        stageId: stages.find((s) => s.name === "Negotiation")!.id,
        customerId: c3.id,
        assignedToId: admin.id,
        expectedCloseAt: new Date(Date.now() + 14 * 86400000),
      },
      {
        businessId: business.id,
        title: "Closed patio conversion",
        value: 31000,
        stageId: stages.find((s) => s.name === "Won")!.id,
        customerId: c1.id,
        companyId: acme.id,
        assignedToId: manager.id,
      },
    ],
  });

  await prisma.task.createMany({
    data: [
      {
        businessId: business.id,
        title: "Send revised proposal",
        description: "Include material allowances",
        dueAt: new Date(Date.now() + 2 * 86400000),
        priority: "HIGH",
        status: "TODO",
        assignedToId: manager.id,
        customerId: c1.id,
      },
      {
        businessId: business.id,
        title: "Follow up after walkthrough",
        dueAt: new Date(Date.now() - 86400000),
        priority: "URGENT",
        status: "IN_PROGRESS",
        assignedToId: staff.id,
        customerId: c2.id,
      },
      {
        businessId: business.id,
        title: "Schedule design consult",
        dueAt: new Date(Date.now() + 5 * 86400000),
        priority: "MEDIUM",
        status: "TODO",
        assignedToId: admin.id,
        customerId: c3.id,
      },
      {
        businessId: business.id,
        title: "Archive won paperwork",
        dueAt: new Date(Date.now() - 3 * 86400000),
        priority: "LOW",
        status: "COMPLETED",
        completedAt: new Date(),
        assignedToId: manager.id,
        customerId: c1.id,
      },
    ],
  });

  console.log("Demo seed complete");
  console.log("Login: admin@demo.crm / password123");
  console.log("Also: manager@demo.crm, staff@demo.crm / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
