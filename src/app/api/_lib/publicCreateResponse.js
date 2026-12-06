// Response for an anonymous create.
//
// Public forms (subscribe) accept posts from anyone, so the reply must not tell
// the caller anything it could not learn by filling the form once: a repeat
// sign-up and a first sign-up have to look byte-for-byte identical. Keeping the
// shape in one place makes that guarantee testable instead of aspirational.

export const PUBLIC_CREATE_MESSAGE = "Created successfully";

/** The only body an anonymous create may ever return. */
export function publicCreateResponse() {
  return { message: PUBLIC_CREATE_MESSAGE };
}
