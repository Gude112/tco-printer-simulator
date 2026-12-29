import { describe, expect, it } from "vitest";
import { AMAZON_ASSOCIATE_DISCLOSURE } from "@/config/disclosures";

describe("AMAZON_ASSOCIATE_DISCLOSURE", () => {
  it("matches the exact required Amazon Associates phrase verbatim", () => {
    expect(AMAZON_ASSOCIATE_DISCLOSURE).toBe(
      "Amazonのアソシエイトとして、家電TCO検証ラボは適格販売により収入を得ています。"
    );
  });
});
