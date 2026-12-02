const form = document.getElementById("loanForm");
const formError = document.getElementById("formError");

const fields = {
  name: document.getElementById("applicantName"),
  income: document.getElementById("monthlyIncome"),
  debt: document.getElementById("monthlyDebt"),
  credit: document.getElementById("creditScore"),
  loan: document.getElementById("loanAmount"),
  tenure: document.getElementById("tenureMonths"),
  recentApps: document.getElementById("recentApps"),
  docMismatch: document.getElementById("docMismatch"),
};

function fillSample(isFraudCase) {
  formError.textContent = "";
  if (isFraudCase) {
    fields.name.value = "Kamran Tariq";
    fields.income.value = 65000;
    fields.debt.value = 38000;
    fields.credit.value = 540;
    fields.loan.value = 3500000;
    fields.tenure.value = 24;
    fields.recentApps.value = 5;
    fields.docMismatch.checked = true;
  } else {
    fields.name.value = "Sana Farooq";
    fields.income.value = 160000;
    fields.debt.value = 22000;
    fields.credit.value = 745;
    fields.loan.value = 1200000;
    fields.tenure.value = 36;
    fields.recentApps.value = 1;
    fields.docMismatch.checked = false;
  }
}

document.getElementById("sampleGood").addEventListener("click", () => fillSample(false));
document.getElementById("sampleFraud").addEventListener("click", () => fillSample(true));

form.addEventListener("submit", (e) => {
  e.preventDefault();
  formError.textContent = "";

  const name = fields.name.value.trim();
  const income = Number(fields.income.value);
  const debt = Number(fields.debt.value);
  const credit = Number(fields.credit.value);
  const loan = Number(fields.loan.value);
  const tenure = Number(fields.tenure.value);
  const recentApps = Number(fields.recentApps.value);
  const docMismatch = fields.docMismatch.checked;

  if (!name || income <= 0 || debt < 0 || credit < 300 || credit > 850 || loan <= 0 || tenure <= 0 || recentApps < 0) {
    formError.textContent = "Please fill all fields with valid positive values (credit score: 300–850).";
    return;
  }

  // Estimated monthly installment (simple principal/tenure baseline for UI simulation)
  const emi = Math.round(loan / tenure);
  const totalObligationRatio = (debt + emi) / income;
  const loanToAnnualIncome = loan / (income * 12);

  // Eligibility Score (0 - 100)
  let eligScore = 50;
  const reasons = [];

  if (credit >= 700) {
    eligScore += 25;
    reasons.push(`Strong credit score (${credit}) supports repayment reliability.`);
  } else if (credit >= 620) {
    eligScore += 8;
    reasons.push(`Moderate credit score (${credit}) requires careful review.`);
  } else {
    eligScore -= 25;
    reasons.push(`Low credit score (${credit}) increases default risk.`);
  }

  if (totalObligationRatio <= 0.4) {
    eligScore += 20;
    reasons.push(`Debt-to-income ratio (${Math.round(totalObligationRatio * 100)}%) is within manageable limit.`);
  } else if (totalObligationRatio <= 0.6) {
    eligScore += 2;
    reasons.push(`Debt-to-income ratio (${Math.round(totalObligationRatio * 100)}%) is moderately high.`);
  } else {
    eligScore -= 25;
    reasons.push(`High obligation ratio (${Math.round(totalObligationRatio * 100)}%) strains monthly repayment.`);
  }

  eligScore = Math.max(0, Math.min(100, eligScore));

  // Fraud Risk Score (0 - 100)
  let fraudRisk = 10;
  if (loanToAnnualIncome > 2.5) {
    fraudRisk += 30;
    reasons.push(`Requested loan (${loan.toLocaleString()} PKR) is high relative to annual income.`);
  }
  if (recentApps >= 4) {
    fraudRisk += 25;
    reasons.push(`Multiple recent applications (${recentApps} in 30 days) flagged as unusual velocity.`);
  }
  if (docMismatch) {
    fraudRisk += 30;
    reasons.push("Document / income mismatch flag was marked for verification.");
  }
  fraudRisk = Math.max(0, Math.min(100, fraudRisk));

  // Eligibility Status
  const eligPill = document.getElementById("eligibilityStatus");
  const eligSummary = document.getElementById("eligibilitySummary");
  if (eligScore >= 70) {
    eligPill.textContent = "Eligible";
    eligPill.className = "status-pill good";
    eligSummary.textContent = `${name} meets baseline repayment and credit thresholds.`;
  } else if (eligScore >= 45) {
    eligPill.textContent = "Manual Review";
    eligPill.className = "status-pill warn";
    eligSummary.textContent = `${name} sits in the borderline zone and needs officer verification.`;
  } else {
    eligPill.textContent = "Not Eligible";
    eligPill.className = "status-pill danger";
    eligSummary.textContent = `${name} does not currently meet eligibility thresholds.`;
  }

  // Fraud Status
  const fraudPill = document.getElementById("fraudStatus");
  const fraudSummary = document.getElementById("fraudSummary");
  const queueRoute = document.getElementById("queueRoute");

  if (fraudRisk >= 60) {
    fraudPill.textContent = "High Fraud Risk";
    fraudPill.className = "status-pill danger";
    fraudSummary.textContent = "Anomalous signals detected; route to fraud investigation team.";
    queueRoute.textContent = "Fraud Investigation Queue";
  } else if (fraudRisk >= 30) {
    fraudPill.textContent = "Medium Fraud Risk";
    fraudPill.className = "status-pill warn";
    fraudSummary.textContent = "Some risk indicators present; verify supporting documents before approval.";
    queueRoute.textContent = "Senior Credit Review";
  } else {
    fraudPill.textContent = "Low Fraud Risk";
    fraudPill.className = "status-pill good";
    fraudSummary.textContent = "No major anomaly indicators triggered on this application.";
    queueRoute.textContent = "Standard Officer Workflow";
  }

  document.getElementById("eligibilityScore").textContent = `${eligScore} / 100`;
  document.getElementById("estimatedEmi").textContent = `PKR ${emi.toLocaleString()}`;
  document.getElementById("fraudScore").textContent = `${fraudRisk} / 100`;

  const factorList = document.getElementById("factorList");
  factorList.innerHTML = reasons.map((item) => `<li>${item}</li>`).join("");
});