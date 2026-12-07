const BENCHMARK_ROI = 250;
const DEMO_URL = "https://home.pivotapp.ai/";

const MODEL = {
  discountRate: 0.10,
  cogsPctRevenue: 0.48,
  logisticsPctRevenue: 0.11,
  sgaPctRevenue: 0.10,
  directRenewalPct: 0.20,
  logisticsRenewalPct: 0.50,
  sgaRenewalPct: 0.33,
  directSavings: [0.005, 0.009, 0.014],
  logisticsSavings: [0.004, 0.013, 0.020],
  sgaSavings: [0.002, 0.005, 0.007],
  reportingAutomation: [0.33, 0.66, 1.00],
  invoiceReallocation: [0.17, 0.33, 0.50],
  coupaAttributionPct: 0.30,
  spendSavingsRisk: 0.15,
  assetRisk: 0.10,
  invoicingRisk: 0.10,
  reportingRisk: 0.15,
  technologyRisk: 0.20,
  costRisk: 0.10,
  assetSpendPctRevenue: 0.0005375,
  legacyTechPctRevenue: 0.00000703125,
  assetRedeploymentSavingsPct: 0.10,
  financeFteRate: 100000,
  reportingHourlyRate: 40,
  subscription: [150000, 200000, 250000],
  implementation: [200000, 75000, 25000],
  deploymentFtes: [6, 4, 1],
  deploymentHoursPerFte: [600, 400, 200],
  deploymentHourlyRate: 75,
  trainingHoursPerFte: [12, 8, 6],
  trainingHourlyRate: 40,
  adminFtes: [1.0, 0.75, 0.50],
  adminFullyBurdenedRate: 120000
};

const form = document.getElementById("roiForm");
const results = document.getElementById("results");
const loading = document.getElementById("loading");

function stripNumber(value) {
  return Number(String(value || "").replace(/[^\d.-]/g, "")) || 0;
}

function formatNumber(value) {
  if (!value) return "";
  return value.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

function formatCurrencyInput(value) {
  const num = stripNumber(value);
  if (!num) return "";
  return num.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });
}

function money(value) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });
}

function percent(value) {
  return `${Math.round(value)}%`;
}

function pv(value, year) {
  return value / Math.pow(1 + MODEL.discountRate, year);
}

function formatRenewal(monthValue) {
  if (!monthValue) return "Not provided";
  const [year, month] = monthValue.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function clearErrors() {
  ["companyName", "revenue", "employees", "renewalDate", "invoices"].forEach((id) => {
    document.getElementById(id).classList.remove("invalid");
    const error = document.getElementById(`${id}Error`);
    if (error) error.textContent = "";
  });
}

function showError(id, message) {
  document.getElementById(id).classList.add("invalid");
  const error = document.getElementById(`${id}Error`);
  if (error) error.textContent = message;
}

function addCurrencyFormatter(id) {
  const input = document.getElementById(id);

  input.addEventListener("input", () => {
    const raw = stripNumber(input.value);
    input.value = raw ? formatCurrencyInput(raw) : "";
  });
}

function addIntegerFormatter(id) {
  const input = document.getElementById(id);

  input.addEventListener("input", () => {
    const raw = stripNumber(input.value);
    input.value = raw ? formatNumber(raw) : "";
  });
}

addCurrencyFormatter("revenue");
addIntegerFormatter("employees");
addIntegerFormatter("invoices");

function validateInputs(inputs) {
  clearErrors();
  let valid = true;

  if (!inputs.companyName) {
    showError("companyName", "Enter a company name.");
    valid = false;
  }

  if (!inputs.revenue || inputs.revenue <= 0) {
    showError("revenue", "Enter annual revenue.");
    valid = false;
  }

  if (!inputs.employees || inputs.employees <= 0) {
    showError("employees", "Enter employee count.");
    valid = false;
  }

  if (!inputs.renewalDate) {
    showError("renewalDate", "Select a Coupa renewal month.");
    valid = false;
  }

  return valid;
}

function calculateBusinessCase(inputs) {
  const revenue = inputs.revenue;
  const employees = inputs.employees;

  const apFtes =
    inputs.invoices > 0
      ? Math.max(1, Math.round(inputs.invoices / 6000))
      : Math.max(1, Math.round(employees / 4286));

  const reportingHours = Math.max(250, Math.round(employees * 0.2167));
  const duplicateAssetSpend = revenue * MODEL.assetSpendPctRevenue;
  const legacyTechnologyCost = revenue * MODEL.legacyTechPctRevenue;

  const annualBenefitsByYear = [];
  const annualCostsByYear = [];
  const benefitBreakdownYear1 = {
    procurementSavings: 0,
    apAutomationSavings: 0,
    processSavings: 0
  };

  for (let i = 0; i < 3; i++) {
    const directMaterialsSavings =
      revenue *
      MODEL.cogsPctRevenue *
      MODEL.directRenewalPct *
      MODEL.directSavings[i] *
      MODEL.coupaAttributionPct *
      (1 - MODEL.spendSavingsRisk);

    const logisticsSavings =
      revenue *
      MODEL.logisticsPctRevenue *
      MODEL.logisticsRenewalPct *
      MODEL.logisticsSavings[i] *
      MODEL.coupaAttributionPct *
      (1 - MODEL.spendSavingsRisk);

    const sgaSavings =
      revenue *
      MODEL.sgaPctRevenue *
      MODEL.sgaRenewalPct *
      MODEL.sgaSavings[i] *
      MODEL.coupaAttributionPct *
      (1 - MODEL.spendSavingsRisk);

    const assetSavings =
      duplicateAssetSpend *
      MODEL.assetRedeploymentSavingsPct *
      MODEL.coupaAttributionPct *
      (1 - MODEL.assetRisk);

    const invoicingSavings =
      apFtes *
      MODEL.financeFteRate *
      MODEL.invoiceReallocation[i] *
      (1 - MODEL.invoicingRisk);

    const reportingSavings =
      reportingHours *
      MODEL.reportingHourlyRate *
      MODEL.reportingAutomation[i] *
      (1 - MODEL.reportingRisk);

    const legacyTechSavings =
      i === 0 ? 0 : legacyTechnologyCost * (1 - MODEL.technologyRisk);

    const annualBenefits =
      directMaterialsSavings +
      logisticsSavings +
      sgaSavings +
      assetSavings +
      invoicingSavings +
      reportingSavings +
      legacyTechSavings;

    annualBenefitsByYear.push(annualBenefits);

    if (i === 0) {
      benefitBreakdownYear1.procurementSavings =
        directMaterialsSavings + logisticsSavings + sgaSavings + assetSavings;
      benefitBreakdownYear1.apAutomationSavings = invoicingSavings;
      benefitBreakdownYear1.processSavings = reportingSavings;
    }

    const deploymentCost =
      MODEL.deploymentFtes[i] *
      MODEL.deploymentHoursPerFte[i] *
      MODEL.deploymentHourlyRate *
      (1 + MODEL.costRisk);

    const trainingFtes =
      Math.max(20, Math.round(employees * [0.15, 0.25, 0.35][i]));

    const trainingCost =
      trainingFtes *
      MODEL.trainingHoursPerFte[i] *
      MODEL.trainingHourlyRate *
      (1 + MODEL.costRisk);

    const adminCost =
      MODEL.adminFtes[i] *
      MODEL.adminFullyBurdenedRate *
      (1 + MODEL.costRisk);

    const annualCost =
      MODEL.subscription[i] +
      MODEL.implementation[i] +
      deploymentCost +
      trainingCost +
      adminCost;

    annualCostsByYear.push(annualCost);
  }

  const upfrontCost = MODEL.implementation[0];

  const benefitsPV =
    pv(annualBenefitsByYear[0], 1) +
    pv(annualBenefitsByYear[1], 2) +
    pv(annualBenefitsByYear[2], 3);

  const costsPV =
    upfrontCost +
    pv(annualCostsByYear[0], 1) +
    pv(annualCostsByYear[1], 2) +
    pv(annualCostsByYear[2], 3);

  const npv = benefitsPV - costsPV;
  const roi = (npv / costsPV) * 100;
  const simpleThreeYearBenefits = annualBenefitsByYear.reduce((sum, value) => sum + value, 0);
  const simpleThreeYearCosts = upfrontCost + annualCostsByYear.reduce((sum, value) => sum + value, 0);
  const paybackMonths =
    annualBenefitsByYear[0] > 0 ? (upfrontCost / annualBenefitsByYear[0]) * 12 : Infinity;

  return {
    annualBenefitsByYear,
    annualCostsByYear,
    procurementSavings: benefitBreakdownYear1.procurementSavings,
    apAutomationSavings: benefitBreakdownYear1.apAutomationSavings,
    processSavings: benefitBreakdownYear1.processSavings,
    annualBenefits: annualBenefitsByYear[0],
    threeYearBenefits: simpleThreeYearBenefits,
    threeYearCosts: simpleThreeYearCosts,
    benefitsPV,
    costsPV,
    npv,
    roi,
    paybackMonths
  };
}

function renderResults(inputs, output) {
  const renewalLabel = formatRenewal(inputs.renewalDate);

  document.getElementById("resultTitle").textContent =
    `${inputs.companyName || "Your company"}'s estimated ROI`;

  document.getElementById("roiOutput").textContent = percent(output.roi);
  document.getElementById("benefitsOutput").textContent = money(output.threeYearBenefits);
  document.getElementById("costsOutput").textContent = money(output.threeYearCosts);
  document.getElementById("paybackOutput").textContent =
    formatPaybackYears(output.paybackMonths);

  document.getElementById("procurementSavingsOutput").textContent = money(output.procurementSavings);
  document.getElementById("apSavingsOutput").textContent = money(output.apAutomationSavings);
  document.getElementById("processSavingsOutput").textContent = money(output.processSavings);
  document.getElementById("annualSavingsOutput").textContent = money(output.annualBenefits);

  document.getElementById("yourBenchmarkLabel").textContent = percent(output.roi);
  document.getElementById("yourBar").style.width =
    `${Math.max(0, Math.min(100, (output.roi / BENCHMARK_ROI) * 100))}%`;

  let message = "";
  let cta = "";

  if (output.roi > BENCHMARK_ROI) {
    message = "You're ahead of the benchmark.";
    cta = "Schedule an ROI review";
  } else if (output.roi > 0) {
    message = "There's room to improve. See how you compare to the over 250% ROI benchmark.";
    cta = "See how you compare";
  } else {
    message = `Your projected ROI is negative. Explore your options before your next renewal: ${renewalLabel}.`;
    cta = "Explore Coupa alternatives";
  }

  document.getElementById("resultMessage").textContent = message;
  document.getElementById("ctaButton").textContent = cta;

  results.classList.remove("hidden");
  results.scrollIntoView({ behavior: "smooth", block: "start" });

  window.latestCoupaRoiSubmission = {
    submittedAt: new Date().toISOString(),
    ...inputs,
    ...output,
    ctaShown: cta
  };
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const inputs = {
    companyName: document.getElementById("companyName").value.trim(),
    revenue: stripNumber(document.getElementById("revenue").value),
    employees: stripNumber(document.getElementById("employees").value),
    invoices: stripNumber(document.getElementById("invoices").value),
    renewalDate: document.getElementById("renewalDate").value
  };

  if (!validateInputs(inputs)) {
    return;
  }

  results.classList.add("hidden");
  loading.classList.remove("hidden");
  loading.scrollIntoView({ behavior: "smooth", block: "start" });

  const output = calculateBusinessCase(inputs);

  setTimeout(() => {
    loading.classList.add("hidden");
    renderResults(inputs, output);
  }, 1000);
});

document.getElementById("ctaButton").addEventListener("click", () => {
  window.location.href = DEMO_URL;
});

function formatPaybackYears(months) {
  if (!Number.isFinite(months) || months > 36) return "More than 3 years";
  const years = Math.round((months / 12) * 10) / 10;
  if (years < 0.1) return "Under 0.1 years";
  return `${years} ${years === 1 ? "year" : "years"}`;
}
