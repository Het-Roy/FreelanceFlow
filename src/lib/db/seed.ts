import { connectDB } from "@/lib/db/connection";
import { Client, Project, Task, Deliverable, Payment } from "@/models";

export const sampleSeedData = async () => {
  await connectDB();

  // Clear existing
  await Promise.all([
    Client.deleteMany({}),
    Project.deleteMany({}),
    Task.deleteMany({}),
    Deliverable.deleteMany({}),
    Payment.deleteMany({}),
  ]);

  // 1. Clients
  const clientAlpha = await Client.create({
    name: "Aarav Sharma",
    email: "aarav@alphacore.io",
    phone: "+91 98765 43210",
    company: "AlphaCore Labs",
    address: "Bangalore, Karnataka, India",
    notes: "High priority fintech client, prefers weekly Monday updates.",
    isArchived: false,
  });

  const clientBeta = await Client.create({
    name: "Elena Rostova",
    email: "elena@nordicstudio.design",
    phone: "+44 20 7946 0912",
    company: "Nordic Design Studio",
    address: "London, UK",
    notes: "Design agency partner for frontend and brand systems.",
    isArchived: false,
  });

  const clientGamma = await Client.create({
    name: "Vikram Malhotra",
    email: "vikram@malhotratech.com",
    phone: "+91 91234 56789",
    company: "Malhotra Retail Systems",
    address: "Mumbai, Maharashtra, India",
    notes: "E-commerce platform migration and loyalty portal.",
    isArchived: false,
  });

  // 2. Projects
  const project1 = await Project.create({
    title: "Fintech Dashboard Redesign",
    description: "Complete redesign and Next.js migration of the core wealth management dashboard.",
    clientId: clientAlpha._id,
    budget: 250000,
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    priority: "High",
    status: "In Progress",
    isArchived: false,
  });

  const project2 = await Project.create({
    title: "Design System & Component Library",
    description: "Accessible, minimal UI components for enterprise client workspace.",
    clientId: clientBeta._id,
    budget: 180000,
    startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    deadline: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    priority: "Medium",
    status: "Completed",
    isArchived: false,
  });

  const project3 = await Project.create({
    title: "Omnichannel POS Integration",
    description: "Real-time inventory and POS sync pipeline with offline support.",
    clientId: clientGamma._id,
    budget: 320000,
    startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    priority: "High",
    status: "Planning",
    isArchived: false,
  });

  // 3. Tasks & Milestones
  await Task.create([
    {
      title: "Wireframe approval and information architecture",
      description: "Finalize high-fidelity wireframes with client stakeholders.",
      projectId: project1._id,
      isMilestone: true,
      deadline: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      priority: "High",
      status: "Completed",
      completionDate: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Implement responsive layout shell & auth guard",
      description: "App router root layout and responsive workspace sidebar.",
      projectId: project1._id,
      isMilestone: false,
      deadline: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      priority: "Medium",
      status: "Completed",
      completionDate: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Build portfolio analytics charts & Recharts integration",
      description: "Interactive monochromatic line and bar charts for asset allocation.",
      projectId: project1._id,
      isMilestone: true,
      deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      priority: "High",
      status: "In Progress",
      completionDate: null,
    },
    {
      title: "Cross-browser regression testing & Lighthouse audit",
      description: "Ensure 95+ performance scores and complete accessibility compliance.",
      projectId: project1._id,
      isMilestone: false,
      deadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
      priority: "Medium",
      status: "To Do",
      completionDate: null,
    },
    // Project 2 tasks (Completed project)
    {
      title: "Token architecture and theme contract",
      description: "Define CSS custom properties and dark/light mode tokens.",
      projectId: project2._id,
      isMilestone: true,
      deadline: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000),
      priority: "High",
      status: "Completed",
      completionDate: new Date(Date.now() - 51 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Storybook documentation & npm package publishing",
      description: "Publish version 1.0.0 to private npm repository.",
      projectId: project2._id,
      isMilestone: true,
      deadline: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      priority: "Medium",
      status: "Completed",
      completionDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    },
    // Project 3 tasks (Planning)
    {
      title: "API contract definition with ERP team",
      description: "Specify Swagger/OpenAPI schemas for inventory updates.",
      projectId: project3._id,
      isMilestone: true,
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      priority: "High",
      status: "In Progress",
      completionDate: null,
    },
  ]);

  // 4. Deliverables
  await Deliverable.create([
    {
      title: "Figma UI Kit & Design Specifications",
      description: "Complete design component library and responsive breakpoint specifications.",
      projectId: project1._id,
      submissionDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      status: "Approved",
      fileUrl: "https://www.figma.com/design/sample-project-flow",
      fileName: "fintech_dashboard_specs_v2.pdf",
      fileSize: 4520000,
      history: [
        {
          status: "Pending",
          note: "Initial deliverable draft created",
          updatedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        },
        {
          status: "Submitted",
          note: "Submitted for client design review",
          updatedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
        },
        {
          status: "Approved",
          note: "Client approved without further revisions",
          updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        },
      ],
    },
    {
      title: "Frontend Beta Release & Documentation",
      description: "Deployable preview build URL and installation walkthrough.",
      projectId: project1._id,
      submissionDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      status: "Submitted",
      fileUrl: "https://preview.freelanceflow.demo/release-beta",
      fileName: "release_notes_v0.9.zip",
      fileSize: 8400000,
      history: [
        {
          status: "Pending",
          note: "Created",
          updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        },
        {
          status: "Submitted",
          note: "Sent for client acceptance testing",
          updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
      ],
    },
    {
      title: "NPM Component Library Package v1.0",
      description: "Compiled distribution files and changelog.",
      projectId: project2._id,
      submissionDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
      status: "Approved",
      fileUrl: "https://github.com/freelanceflow/design-tokens",
      fileName: "component_library_v1.zip",
      fileSize: 12500000,
      history: [
        {
          status: "Submitted",
          note: "Release package submitted",
          updatedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        },
        {
          status: "Approved",
          note: "Final sign-off received",
          updatedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
        },
      ],
    },
  ]);

  // 5. Payments
  await Payment.create([
    {
      projectId: project1._id,
      amount: 100000,
      paymentDate: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000),
      paymentMethod: "Bank Transfer",
      paymentStatus: "Successful",
      description: "40% upfront milestone deposit",
      isAdvancePayment: true,
    },
    {
      projectId: project1._id,
      amount: 50000,
      paymentDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      paymentMethod: "UPI",
      paymentStatus: "Successful",
      description: "Sprint 1 milestone achievement payout",
      isAdvancePayment: false,
    },
    {
      projectId: project2._id,
      amount: 180000,
      paymentDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      paymentMethod: "Bank Transfer",
      paymentStatus: "Successful",
      description: "Full final project invoice settlement",
      isAdvancePayment: false,
    },
    {
      projectId: project3._id,
      amount: 80000,
      paymentDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      paymentMethod: "Bank Transfer",
      paymentStatus: "Pending",
      description: "Initiation retainer pending invoice processing",
      isAdvancePayment: true,
    },
  ]);

  return {
    clients: 3,
    projects: 3,
    tasks: 7,
    deliverables: 3,
    payments: 4,
  };
};
