"use client";

// ManagerFormTitle — intentionally a no-op.
//
// The form's back control lives in the HEADER at the top-left corner
// (ManagerCreateEditFormLayout's mfl-back link -> the collection list). The
// older in-body ArrowBackButton rendered a redundant "← ← ←" row under the big
// title, which duplicated the header back and looked broken. So this component
// renders nothing now, but is kept as a no-op so every form's <FormTitle/>
// import keeps working. If a future change wants a second back control in the
// body, render it here.
const FormTitle = () => null;

export default FormTitle;
