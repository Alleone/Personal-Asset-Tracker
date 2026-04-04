export const TRANSACTION_CATEGORIES = [
  { value: "Зарплата", label: "Зарплата" },
  { value: "Фриланс", label: "Фриланс" },
  { value: "Инвестиции", label: "Инвестиции" },
  { value: "Подарок", label: "Подарок" },
  { value: "Прочие доходы", label: "Прочие доходы" },
  { value: "Еда и рестораны", label: "Еда и рестораны" },
  { value: "Транспорт", label: "Транспорт" },
  { value: "Жильё", label: "Жильё" },
  { value: "Здоровье", label: "Здоровье" },
  { value: "Покупки", label: "Покупки" },
  { value: "Развлечения", label: "Развлечения" },
  { value: "Образование", label: "Образование" },
  { value: "Коммунальные услуги", label: "Коммунальные услуги" },
  { value: "Прочие расходы", label: "Прочие расходы" },
] as const;

export type TransactionCategory = typeof TRANSACTION_CATEGORIES[number]["value"];
