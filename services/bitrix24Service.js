const axios = require('axios');
require('dotenv').config();

class Bitrix24Service {
  constructor() {
    // Вебхук URL из переменных окружения
    // Формат: https://ваш-домен.bitrix24.ru/rest/1/ваш-вебхук-код/
    let webhookUrl = process.env.BITRIX24_WEBHOOK_URL;
    
    if (!webhookUrl) {
      throw new Error('BITRIX24_WEBHOOK_URL не установлен в .env файле');
    }

    // Убеждаемся, что URL заканчивается на /
    this.webhookUrl = webhookUrl.endsWith('/') ? webhookUrl : webhookUrl + '/';
  }

  /**
   * Выполняет запрос к REST API Битрикс24
   * @param {string} method - Метод API (например, 'crm.company.list')
   * @param {object} params - Параметры запроса
   * @returns {Promise} Результат запроса
   */
  async apiCall(method, params = {}) {
    try {
      // Битрикс24 REST API поддерживает как GET, так и POST
      // Используем POST для большей надежности
      const response = await axios.post(
        `${this.webhookUrl}${method}`,
        params,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.error) {
        throw new Error(`Ошибка API: ${response.data.error_description || response.data.error}`);
      }

      return response.data;
    } catch (error) {
      if (error.response) {
        const errorMsg = error.response.data?.error_description || 
                        error.response.data?.error || 
                        error.response.statusText;
        throw new Error(`HTTP ошибка ${error.response.status}: ${errorMsg}`);
      }
      throw error;
    }
  }

  /**
   * Получает все компании с пагинацией
   * @param {number} limit - Максимальное количество компаний для получения
   * @returns {Promise<Array>} Массив компаний
   */
  async getAllCompanies(limit = 10000) {
    const allCompanies = [];
    let start = 0;
    const batchSize = 50; // Битрикс24 обычно возвращает до 50 записей за раз

    console.log(`Начинаем загрузку компаний (лимит: ${limit})...`);

    while (allCompanies.length < limit) {
      try {
        const result = await this.apiCall('crm.company.list', {
          start: start,
          order: { ID: 'ASC' },
          select: ['ID', 'TITLE', 'COMPANY_TYPE', 'INDUSTRY', 'EMPLOYEES', 'REVENUE', 'CURRENCY_ID', 'PHONE', 'EMAIL', 'WEB', 'ADDRESS', 'DATE_CREATE', 'DATE_MODIFY']
        });

        if (!result.result || result.result.length === 0) {
          console.log('Больше компаний не найдено');
          break;
        }

        allCompanies.push(...result.result);
        console.log(`Загружено компаний: ${allCompanies.length}`);

        // Если получено меньше batchSize, значит это последняя страница
        if (result.result.length < batchSize) {
          break;
        }

        start += batchSize;

        // Небольшая задержка, чтобы не перегружать API
        await this.sleep(100);
      } catch (error) {
        console.error(`Ошибка при загрузке компаний (start: ${start}):`, error.message);
        throw error;
      }
    }

    // Ограничиваем результат до указанного лимита
    return allCompanies.slice(0, limit);
  }

  /**
   * Утилита для задержки
   * @param {number} ms - Миллисекунды
   * @returns {Promise}
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Получает общее количество компаний
   * @returns {Promise<number>} Количество компаний
   */
  async getCompaniesCount() {
    try {
      const result = await this.apiCall('crm.company.list', {
        start: 0,
        select: ['ID']
      });
      return result.total || 0;
    } catch (error) {
      console.error('Ошибка при получении количества компаний:', error);
      throw error;
    }
  }
}

module.exports = new Bitrix24Service();

