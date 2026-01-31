
export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface BankForm {
  id: string;
  name: string;
  description: string;
  fields: FormField[];
}

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select';
  options?: string[];
  helpText?: string;
}

export type Page = 'welcome' | 'language' | 'service' | 'bank_service_selection' | 'physical_guide' | 'digital_form' | 'account_opening' | 'atm_card_form' | 'kyc_update' | 'cheque_book_request';
export type FillingMode = 'physical' | 'digital';
