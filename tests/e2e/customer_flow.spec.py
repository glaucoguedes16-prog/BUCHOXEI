"""
Testes E2E Selenium para o fluxo principal do BUCHO XEI!
Pré-requisito: app do cliente rodando em BASE_URL (padrão http://localhost:5173).
"""
import os
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

BASE_URL = os.getenv("BASE_URL", "http://localhost:5173")


@pytest.fixture
def driver():
    options = webdriver.ChromeOptions()
    options.add_argument("--headless=new")
    options.add_argument("--window-size=1440,900")
    drv = webdriver.Chrome(options=options)
    yield drv
    drv.quit()


def test_home_renders_bucho_xei_and_default_city(driver):
    driver.get(BASE_URL)
    WebDriverWait(driver, 10).until(EC.presence_of_element_located((By.TAG_NAME, "h1")))
    body_text = driver.find_element(By.TAG_NAME, "body").text
    assert "BUCHO XEI!" in body_text
    assert "Catolé do Rocha" in body_text


def test_explore_and_add_item_to_cart(driver):
    driver.get(f"{BASE_URL}/explore")
    btn = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Adicionar')]"))
    )
    btn.click()
    driver.get(f"{BASE_URL}/cart")
    cart_text = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.TAG_NAME, "main"))
    ).text
    assert "Resumo do Pedido" in cart_text
