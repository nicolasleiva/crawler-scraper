# Web Scraper con Crawler, cheerio y Node.js

Este proyecto es un script de web scraping que utiliza la biblioteca crawler y cheerio para navegar a través de páginas web y extraer texto. El script navega a una URL proporcionada, extrae todo el texto de la página y lo guarda en un archivo de texto. Luego, el script visita todas las páginas a las que se enlaza desde la página inicial y repite el proceso.

## Requisitos

- Node.js (v18 o superior recomendado)
- npm

## Instalación

Primero, clona este repositorio a tu máquina local:

```
https://github.com/nicolasleiva/crawler-scraper/
```

Luego, navega al directorio del proyecto:

```
cd crawler-scraper
```

Instala las dependencias necesarias con npm:

```
npm install
```

## Uso

Puedes ejecutar el script de web scraping con el siguiente comando:

```
node main.js <URL>
```

Donde `<URL>` es la URL de la página web que quieres raspar. Por ejemplo:

```
node main.js https://stripe.com/docs/development/get-started
```

## Notas

Este script guarda el texto extraído de cada página en un archivo de texto en un directorio con el nombre del dominio de la página. Cada archivo de texto tiene un nombre basado en la ruta de la URL de la página.

Ten en cuenta que este script puede no funcionar bien con todas las páginas web, especialmente aquellas que requieren JavaScript para mostrar su contenido o aquellas que tienen medidas de detección de bots. Además, debido a que el script recorre todo el DOM de cada página, puede ser lento para las páginas web muy grandes.

## Licencia

Este proyecto está hecho con amor por Nico :heart:
