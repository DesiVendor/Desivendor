/** Error codes map to translated messages in the dictionaries (form.errors.*). */
export type FieldError = "required" | "email" | "url" | "consent" | "tooLong";

export type FormState = {
  status: "idle" | "success" | "error";
  errors?: Record<string, FieldError>;
  /** Field values echoed back so nothing is lost when validation fails. */
  values?: Record<string, string | string[]>;
};

export const initialFormState: FormState = { status: "idle" };

export const vendorCategories = ["food", "sweets", "clothing", "jewellery", "henna", "home", "kids", "services", "other"] as const;
export const boothSizes = ["single", "double", "corner", "food", "food-double"] as const;
export const sponsorInterests = ["title", "stage", "booth", "inKind", "unsure"] as const;
