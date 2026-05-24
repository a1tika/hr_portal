import { describe, it, expect } from "vitest";
import {
  formatSalary,
  formatEmploymentType,
  formatApplicationStatus,
  formatJobStatus,
  statusColor,
  jobStatusColor,
} from "./format";

describe("formatSalary", () => {
  it("formats salary range", () => {
    expect(formatSalary(100000, 150000)).toBe("$100,000 - $150,000");
  });

  it("formats min only", () => {
    expect(formatSalary(80000, null)).toBe("From $80,000");
  });

  it("formats max only", () => {
    expect(formatSalary(null, 120000)).toBe("Up to $120,000");
  });

  it("returns not specified for null", () => {
    expect(formatSalary(null, null)).toBe("Not specified");
  });
});

describe("formatEmploymentType", () => {
  it("formats full_time", () => {
    expect(formatEmploymentType("full_time")).toBe("Full Time");
  });

  it("formats part_time", () => {
    expect(formatEmploymentType("part_time")).toBe("Part Time");
  });

  it("formats contract", () => {
    expect(formatEmploymentType("contract")).toBe("Contract");
  });

  it("formats internship", () => {
    expect(formatEmploymentType("internship")).toBe("Internship");
  });
});

describe("formatApplicationStatus", () => {
  it("formats all statuses", () => {
    expect(formatApplicationStatus("applied")).toBe("Applied");
    expect(formatApplicationStatus("reviewing")).toBe("Reviewing");
    expect(formatApplicationStatus("shortlisted")).toBe("Shortlisted");
    expect(formatApplicationStatus("rejected")).toBe("Rejected");
    expect(formatApplicationStatus("hired")).toBe("Hired");
  });
});

describe("formatJobStatus", () => {
  it("capitalizes status", () => {
    expect(formatJobStatus("open")).toBe("Open");
    expect(formatJobStatus("closed")).toBe("Closed");
    expect(formatJobStatus("draft")).toBe("Draft");
  });
});

describe("statusColor", () => {
  it("returns correct color classes", () => {
    expect(statusColor("applied")).toContain("blue");
    expect(statusColor("hired")).toContain("green");
    expect(statusColor("rejected")).toContain("red");
  });
});

describe("jobStatusColor", () => {
  it("returns correct color classes", () => {
    expect(jobStatusColor("open")).toContain("green");
    expect(jobStatusColor("closed")).toContain("red");
    expect(jobStatusColor("draft")).toContain("gray");
  });
});
