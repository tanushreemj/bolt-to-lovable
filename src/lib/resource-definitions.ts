export type ReferenceTable = "clients" | "projects" | "materials" | "suppliers" | "properties" | "workers";
export type ResourceField = {
  name: string;
  label: string;
  kind?: "text" | "email" | "tel" | "number" | "date" | "select" | "textarea" | "file";
  required?: boolean;
  options?: string[];
  reference?: ReferenceTable;
  bucket?: "buildpilot-docs" | "buildpilot-properties";
  multiple?: boolean;
  placeholder?: string;
};
export type ResourceColumn = {
  name: string;
  label: string;
  display?: "money" | "date" | "status" | "percent";
};
export type ResourceDefinition = {
  title: string;
  description: string;
  table: string;
  fields: ResourceField[];
  columns: ResourceColumn[];
  searchKeys: string[];
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
};

export const projectResource: ResourceDefinition = {
  title: "Projects",
  description: "Track scope, schedules, budgets, client agreements, and progress from one place.",
  table: "projects",
  fields: [
    { name: "name", label: "Project name", required: true },
    { name: "client_id", label: "Client", kind: "select", reference: "clients" },
    { name: "description", label: "Scope / notes", kind: "textarea" },
    { name: "status", label: "Status", kind: "select", options: ["planning", "not_started", "in_progress", "on_hold", "completed", "cancelled"] },
    { name: "agreement_amount", label: "Agreement value (₹)", kind: "number" },
    { name: "budget", label: "Budget (₹)", kind: "number" },
    { name: "progress", label: "Progress (%)", kind: "number" },
    { name: "start_date", label: "Start date", kind: "date" },
    { name: "expected_end_date", label: "Expected completion", kind: "date" },
    { name: "address", label: "Address" },
    { name: "city", label: "City" },
    { name: "pincode", label: "PIN code" },
  ],
  columns: [
    { name: "name", label: "Project" },
    { name: "status", label: "Status", display: "status" },
    { name: "progress", label: "Progress", display: "percent" },
    { name: "agreement_amount", label: "Agreement", display: "money" },
    { name: "expected_end_date", label: "Target", display: "date" },
  ],
  searchKeys: ["name", "city", "status"],
};

export const clientResource: ResourceDefinition = {
  title: "Clients",
  description: "Keep contact details and link a registered client account to share project updates.",
  table: "clients",
  fields: [
    { name: "name", label: "Full name", required: true },
    { name: "phone", label: "Phone", kind: "tel" },
    { name: "email", label: "Email", kind: "email" },
    { name: "address", label: "Address" },
    { name: "notes", label: "Notes", kind: "textarea" },
  ],
  columns: [
    { name: "name", label: "Client" },
    { name: "phone", label: "Phone" },
    { name: "email", label: "Email" },
    { name: "created_at", label: "Added", display: "date" },
  ],
  searchKeys: ["name", "phone", "email"],
};

export const workforceResource: ResourceDefinition = {
  title: "Workforce",
  description: "Maintain worker contacts, job roles, daily rates, and project assignments.",
  table: "workers",
  fields: [
    { name: "name", label: "Worker name", required: true },
    { name: "phone", label: "Phone", kind: "tel" },
    { name: "role", label: "Trade / role" },
    { name: "daily_wage", label: "Daily wage (₹)", kind: "number" },
    { name: "project_id", label: "Assigned project", kind: "select", reference: "projects" },
    { name: "active", label: "Status", kind: "select", options: ["true", "false"] },
  ],
  columns: [
    { name: "name", label: "Worker" },
    { name: "role", label: "Trade" },
    { name: "phone", label: "Phone" },
    { name: "daily_wage", label: "Daily rate", display: "money" },
    { name: "active", label: "Active" },
  ],
  searchKeys: ["name", "phone", "role"],
};

export const materialsResource: ResourceDefinition = {
  title: "Materials & procurement",
  description: "Track stock levels, suppliers, purchase quantities, and project allocations.",
  table: "materials",
  fields: [
    { name: "name", label: "Material", required: true },
    { name: "category", label: "Category" },
    { name: "unit", label: "Unit" },
    { name: "stock_qty", label: "Current stock", kind: "number" },
    { name: "low_stock_threshold", label: "Low-stock alert at", kind: "number" },
  ],
  columns: [
    { name: "name", label: "Material" },
    { name: "category", label: "Category" },
    { name: "stock_qty", label: "On hand" },
    { name: "unit", label: "Unit" },
    { name: "low_stock_threshold", label: "Reorder at" },
  ],
  searchKeys: ["name", "category"],
};

export const suppliersResource: ResourceDefinition = {
  title: "Suppliers",
  description: "A private directory of material and service suppliers.",
  table: "suppliers",
  fields: [
    { name: "name", label: "Supplier", required: true },
    { name: "phone", label: "Phone", kind: "tel" },
    { name: "email", label: "Email", kind: "email" },
    { name: "address", label: "Address" },
    { name: "notes", label: "Notes", kind: "textarea" },
  ],
  columns: [{ name: "name", label: "Supplier" }, { name: "phone", label: "Phone" }, { name: "email", label: "Email" }, { name: "address", label: "Address" }],
  searchKeys: ["name", "phone", "email"],
};

export const purchasesResource: ResourceDefinition = {
  title: "Purchases",
  description: "Record quantities and costs for project materials and supplier orders.",
  table: "purchases",
  fields: [
    { name: "material_id", label: "Material", kind: "select", reference: "materials", required: true },
    { name: "supplier_id", label: "Supplier", kind: "select", reference: "suppliers" },
    { name: "project_id", label: "Project", kind: "select", reference: "projects" },
    { name: "qty", label: "Quantity", kind: "number", required: true },
    { name: "unit_price", label: "Unit price (₹)", kind: "number", required: true },
    { name: "purchase_date", label: "Purchase date", kind: "date", required: true },
    { name: "note", label: "Notes", kind: "textarea" },
  ],
  columns: [{ name: "material_id", label: "Material" }, { name: "qty", label: "Quantity" }, { name: "total_amount", label: "Total", display: "money" }, { name: "purchase_date", label: "Date", display: "date" }],
  searchKeys: ["note"],
};

export const expensesResource: ResourceDefinition = {
  title: "Expenses",
  description: "Record project costs by category; client workspaces only see expenses linked to their projects.",
  table: "expenses",
  fields: [
    { name: "project_id", label: "Project", kind: "select", reference: "projects", required: true },
    { name: "category", label: "Category", kind: "select", options: ["material", "labour", "transport", "equipment", "electricity", "water", "other"] },
    { name: "amount", label: "Amount (₹)", kind: "number", required: true },
    { name: "expense_date", label: "Date", kind: "date", required: true },
    { name: "description", label: "Description", kind: "textarea" },
  ],
  columns: [{ name: "description", label: "Expense" }, { name: "category", label: "Category" }, { name: "amount", label: "Amount", display: "money" }, { name: "expense_date", label: "Date", display: "date" }],
  searchKeys: ["description", "category"],
};

export const propertyResource: ResourceDefinition = {
  title: "Property listings",
  description: "Manage completed homes and make selected listings visible in the marketplace.",
  table: "properties",
  fields: [
    { name: "title", label: "Listing title", required: true },
    { name: "property_type", label: "Property type", kind: "select", options: ["independent_house", "villa", "apartment", "duplex", "other"] },
    { name: "asking_price", label: "Asking price (₹)", kind: "number" },
    { name: "status", label: "Listing status", kind: "select", options: ["draft", "available", "under_auction", "sold"] },
    { name: "bedrooms", label: "Bedrooms", kind: "number" },
    { name: "bathrooms", label: "Bathrooms", kind: "number" },
    { name: "builtup_sqft", label: "Built-up area (sq ft)", kind: "number" },
    { name: "plot_sqft", label: "Plot area (sq ft)", kind: "number" },
    { name: "completion_date", label: "Completion date", kind: "date" },
    { name: "description", label: "Description", kind: "textarea" },
    { name: "cover_image", label: "Cover image", kind: "file", bucket: "buildpilot-properties" },
    { name: "gallery", label: "Additional property photos", kind: "file", bucket: "buildpilot-properties", multiple: true },
    { name: "address", label: "Address" },
    { name: "locality", label: "Locality" },
    { name: "city", label: "City" },
    { name: "district", label: "District" },
    { name: "pincode", label: "PIN code" },
    { name: "latitude", label: "Latitude", kind: "number" },
    { name: "longitude", label: "Longitude", kind: "number" },
  ],
  columns: [{ name: "title", label: "Listing" }, { name: "city", label: "City" }, { name: "asking_price", label: "Asking price", display: "money" }, { name: "status", label: "Status", display: "status" }],
  searchKeys: ["title", "locality", "city", "status"],
};

export const marketRatesResource: ResourceDefinition = {
  title: "Market rates",
  description: "Maintain contractor-specific locality estimates. Built-in values are indicative, not official valuations.",
  table: "market_rates",
  fields: [
    { name: "district", label: "District", required: true },
    { name: "locality", label: "Locality", required: true },
    { name: "property_type", label: "Property type", kind: "select", options: ["independent_house", "villa", "apartment", "duplex", "other"] },
    { name: "rate_min", label: "Low (₹ / sq ft)", kind: "number", required: true },
    { name: "rate_avg", label: "Suggested (₹ / sq ft)", kind: "number", required: true },
    { name: "rate_max", label: "High (₹ / sq ft)", kind: "number", required: true },
    { name: "source_note", label: "Source / notes", kind: "textarea" },
  ],
  columns: [{ name: "locality", label: "Locality" }, { name: "district", label: "District" }, { name: "property_type", label: "Type" }, { name: "rate_min", label: "Low / sq ft", display: "money" }, { name: "rate_avg", label: "Suggested / sq ft", display: "money" }, { name: "rate_max", label: "High / sq ft", display: "money" }],
  searchKeys: ["locality", "district", "property_type"],
};

export const attendanceResource: ResourceDefinition = {
  title: "Attendance",
  description: "Track daily attendance against a worker and project.",
  table: "attendance",
  fields: [
    { name: "worker_id", label: "Worker", kind: "select", reference: "workers", required: true },
    { name: "project_id", label: "Project", kind: "select", reference: "projects" },
    { name: "att_date", label: "Date", kind: "date", required: true },
    { name: "status", label: "Attendance", kind: "select", options: ["present", "absent", "half_day", "leave"] },
    { name: "days", label: "Days counted", kind: "number" },
    { name: "note", label: "Note", kind: "textarea" },
  ],
  columns: [{ name: "worker_id", label: "Worker" }, { name: "project_id", label: "Project" }, { name: "att_date", label: "Date", display: "date" }, { name: "status", label: "Status", display: "status" }, { name: "days", label: "Days" }],
  searchKeys: ["status", "note"],
};

export const workerPaymentsResource: ResourceDefinition = {
  title: "Worker payments",
  description: "Record wages paid to workforce members by date and payment method.",
  table: "worker_payments",
  fields: [
    { name: "worker_id", label: "Worker", kind: "select", reference: "workers", required: true },
    { name: "project_id", label: "Project", kind: "select", reference: "projects" },
    { name: "amount", label: "Amount (₹)", kind: "number", required: true },
    { name: "pay_date", label: "Payment date", kind: "date", required: true },
    { name: "method", label: "Method", kind: "select", options: ["cash", "upi", "bank_transfer", "cheque", "other"] },
    { name: "reference_no", label: "Reference" },
    { name: "note", label: "Note", kind: "textarea" },
  ],
  columns: [{ name: "worker_id", label: "Worker" }, { name: "project_id", label: "Project" }, { name: "amount", label: "Amount", display: "money" }, { name: "pay_date", label: "Date", display: "date" }, { name: "method", label: "Method" }],
  searchKeys: ["reference_no", "note"],
};