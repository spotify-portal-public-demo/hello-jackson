const fs = require("fs");
const path = require("path");

let failures = 0;

function assert(condition, message) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    failures++;
  } else {
    console.log(`PASS: ${message}`);
  }
}

function assertFileExists(filePath) {
  const exists = fs.existsSync(filePath);
  assert(exists, `${filePath} exists`);
  return exists;
}

function assertFileContains(filePath, substring, label) {
  const content = fs.readFileSync(filePath, "utf8");
  assert(content.includes(substring), `${filePath} contains ${label}`);
}

const environments = ["prod", "sandbox"];

for (const env of environments) {
  const dir = path.join(__dirname, "infrastructure", env);

  // remote_state.tf
  const remoteState = path.join(dir, "remote_state.tf");
  if (assertFileExists(remoteState)) {
    assertFileContains(remoteState, 'data "tfe_outputs" "eks_shared"', 'tfe_outputs data block');
    assertFileContains(remoteState, 'organization = "spotify"', 'organization');
    assertFileContains(remoteState, 'workspace    = "EKS-${var.env}"', 'workspace');
  }

  // provider.tf
  const provider = path.join(dir, "provider.tf");
  if (assertFileExists(provider)) {
    assertFileContains(provider, "required_providers", "required_providers block");
    assertFileContains(provider, 'source  = "DataDog/datadog"', "datadog source");
    assertFileContains(provider, 'version = "3.74.0"', "datadog version");
  }

  // monitors.tf
  const monitors = path.join(dir, "monitors.tf");
  if (assertFileExists(monitors)) {
    assertFileContains(monitors, 'module "telemetry"', "telemetry module block");
    assertFileContains(monitors, 'source  = "app.terraform.io/spotify/telemetry/datadog"', "module source");
    assertFileContains(monitors, 'version = "0.43.0"', "module version");
    assertFileContains(monitors, 'environment     = "prod"', "environment");
    assertFileContains(monitors, 'services        = var.services', "services");
    assertFileContains(monitors, 'service_slos    = var.service_slos', "service_slos");
    assertFileContains(monitors, '@slack-capybaras-team-monitor-alerts-prod', "slack_channel");
    assertFileContains(monitors, 'team            = "capybaras"', "team");
    assertFileContains(monitors, "datadog_api_key = var.DATADOG_API_KEY", "datadog_api_key");
    assertFileContains(monitors, "datadog_app_key = var.DATADOG_APP_KEY", "datadog_app_key");
    assertFileContains(monitors, "service_endpoints = {}", "service_endpoints");
  }
}

if (failures > 0) {
  console.error(`\n${failures} test(s) failed`);
  process.exit(1);
} else {
  console.log(`\nAll tests passed`);
}
