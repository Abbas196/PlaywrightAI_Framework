// login.spec.js (CJS)

const { test, expect } = require("@playwright/test");
const { safeClick, safeFill, safeLocator } = require("../utils/locatorHelper");
const applicationLogin = require('../pages/login')
let context,page;
let inventoryList = []
test.beforeAll(async({browser})=>{
  context = await browser.newContext();
  page = await context.newPage();
  const application = new applicationLogin(page);
  await application.goto();
  await application.login();
})

test("Perform order test",async ()=>{
  await expect(page).toHaveURL(/.*inventory.html/);
  const inventoryItems = await safeLocator(page,'[data-test="inventory-list"] .inventory_item', 'Inventory Items List')
  const count = await inventoryItems.count();
  for(let i = 0;i<count;i++){
    const item = inventoryItems.nth(i);
    const itemName = await item.locator('.inventory_item_name ').innerText();
    const itemPrice = await item.locator('.inventory_item_price').innerText();
    const addToCartButton = await item.locator('[data-test^="add-to-cart"]');
    await addToCartButton.click();
    console.log(itemName)
    inventoryList.push(
      {
        'itemName' : itemName,
        'itemPrice' : itemPrice,
        'addToCartButton' : addToCartButton
      }
    )
  }
  console.log(inventoryList);
  await page.locator('[data-test="shopping-cart-link"]').click();
  const selectedInventoryItemsList =  await page.locator('[data-test="inventory-item"]')
  
  const countCartItems = await selectedInventoryItemsList.count();
  for(let i = 0;i<countCartItems;i++){
    const item = await selectedInventoryItemsList.nth(i);
    const inventoryItemName = await item.locator('.inventory_item_name').innerText();
    expect(inventoryItemName === inventoryList[i].itemName).toBeTruthy();
  }
  await page.locator('[data-test="checkout"]').click();
  await page.fill('[data-test="firstName"]','ABC');
  await page.fill('[data-test="lastName"]','DEF');
  await page.fill('[data-test="postalCode"]','91325');
  await page.locator('[data-test="continue"]').click();
  // verify the inventory items :
  await context.close(); 
})