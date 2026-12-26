import test from "node:test";
import assert from "node:assert/strict";
import { companyContactNumbers, companyMapUrl, companyEmail } from "../lib/contact.ts";

test("company contacts have precise international destinations and keep the verified email and map", () => {
  const shared = companyContactNumbers("+1 202 555 0123");
  assert.equal(shared.phone.href, "tel:+12025550123");
  assert.equal(shared.whatsapp.href, "https://wa.me/12025550123");
  assert.equal(shared.sharedNumber, true);
  const separate = companyContactNumbers("+1 202 555 0123", "001 202 555 0191");
  assert.equal(separate.whatsapp.href, "https://wa.me/12025550191");
  assert.equal(separate.sharedNumber, false);
  assert.deepEqual(companyContactNumbers(), { phone: null, whatsapp: null, sharedNumber: false });
  assert.equal(companyContactNumbers("+1 202 555 0123", "ext 29").whatsapp, null);
  assert.equal(companyEmail, "info@bzmagnet.com");
  assert.equal(companyMapUrl, "https://maps.app.goo.gl/P1YyVHoCdGBd9ef37");
});
