import foodMenuImage from "../assets/menu-food.jpg";
import drinkMenuImage from "../assets/menu-drink.png";

const DRINK_CATEGORY_PATTERN = /minuman|drink|beverage/i;
const DRINK_NAME_PATTERN = /kopi|coffee|teh|tea|jus|juice|susu|milk|soda|lemon|matcha|latte|cokelat|chocolate|boba|milkshake|es\s/i;

export function getMenuImage(category, name) {
  const categoryText = String(category || "").trim();
  const isDrink = DRINK_CATEGORY_PATTERN.test(categoryText)
    || (!categoryText && DRINK_NAME_PATTERN.test(String(name || "")));

  return isDrink ? drinkMenuImage : foodMenuImage;
}
