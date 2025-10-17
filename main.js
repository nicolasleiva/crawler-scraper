// import { mkdir, writeFile } from 'fs/promises'
// import { dirname } from 'node:path'
// import { chromium } from 'playwright-extra'
// import stealth from 'puppeteer-extra-plugin-stealth'

// chromium.use(stealth())

// let fileNumber = 1
// let visitedUrls = new Set() // set of visited URLs

// const scrapper = async (url) => {
//   if (visitedUrls.has(url) || !url.startsWith('http')) {
//     // if the url is already visited or not valid, return
//     return
//   }

//   visitedUrls.add(url) // add the url to the visited set

//   const browser = await chromium.launch({headless: false})
//   const page = await browser.newPage()

//   // cambio 1
//   // esérar a que cargue la pagina sie sta demora en renderizar

//   try {
//     await page.goto(url, { waitUntil: 'load' }); // Wait until the page is fully loaded
//   } catch (error) {
//     console.error(`Error navigating to ${url}:`, error);
//     await browser.close(); // Close the browser in case of error
//     return;
//   }

//   await page.goto(url, { waitUntil: 'load' }).catch(console.log)

//   // let links = await page.evaluate(() => {
//     let links;
//     try {
//       links = await page.evaluate(() => {
//     const anchors = document.querySelectorAll('a')

//     document.querySelectorAll('script').forEach((script) => script.remove())
//     document.querySelectorAll('style').forEach((style) => style.remove())
//     document.querySelectorAll('a').forEach((anchor) => anchor.remove())
//     document.querySelectorAll('nav').forEach((nav) =>nav.remove()) // remueve el elemento seleccionado


//     document0

//       .querySelectorAll('button.CodeBlock-extralines')
//       .forEach((codeBlock) => codeBlock.click())

//     document.querySelectorAll('.StripeShellTerminal').forEach((terminal) => terminal.remove())

//     document.querySelectorAll('button').forEach((button) => button.remove())

//     return Array.from(anchors).map((anchor) => anchor.href)
//   })

// } catch (error) {
//   console.error(`Error executing page.evaluate() on ${url}:`, error);
//   await browser.close(); // Close the browser in case of error
//   return;
// }

//   links = [
//     ...new Set(
//       links
//         .filter(Boolean)
//         .map((link) => {
//           try {
//             const url = new URL(link)
//             return url.origin + url.pathname
//           } catch (err) {
//             return null
//           }
//         })
//         .filter(Boolean)
//     )
//   ]

//   const content = await page.evaluate(() => {
//     const walkDOM = (node, func) => {
//       func(node)
//       node = node.firstChild
//       while (node) {
//         walkDOM(node, func)
//         node = node.nextSibling
//       }
//     }

//     const isBlockElement = (node) => {
//       const blockElements = [
//         'DIV',
//         'P',
//         'H1',
//         'H2',
//         'H3',
//         'H4',
//         'H5',
//         'H6',
//         //'OL',
//         'UL',
//         'LI',
//         'PRE',
//         'ADDRESS',
//         'BLOCKQUOTE',
//         'DL',
//         'FIELDSET',
//         'FORM',
//         'HR',
//         //'NOSCRIPT',
//         'TABLE',
//         'ARTICLE',
//         'PRE',
//         'CODE',
//         'SPAN',
//         'LABEL',
//         'A',
//         'HREF',
//         'CODE',
//         'SPAN',
//         'PRE',
//         'BOTTON',
//         'ASIDE',
//       ]
//       return blockElements.includes(node.nodeName)
//     }

//     let textContent = ''
//     walkDOM(document.body, function (node) {
//       if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '') {
//         textContent += node.textContent + '\n'
//         if (node.parentNode && isBlockElement(node.parentNode)) {
//           textContent += '\n'
//         }
//       }
//     })

//     return textContent
//   })

//   const fileName = `out/${new URL(url).host}/${fileNumber}${new URL(url).pathname.replaceAll(
//     '/',
//     '-'
//   )}.txt`

//   const dir = dirname(fileName)

//   try {
//     await mkdir(dir, { recursive: true })
//   } catch (error) {
//     if (error.code !== 'EEXIST') throw error
//   }

//   await writeFile(fileName, content)
//   fileNumber++

//   console.log(`scraped ${url}`)

//   await page.close()
//   await browser.close()

//   return links
// }

// const main = async () => {
//   const url = process.argv[2]
//   if (!url) {
//     console.error('Please provide a URL as a command-line argument.')
//     process.exit(1)
//   }

//   let links = await scrapper(url)

//   // const res = await fetch('https://ai-api.maol.dev/v1/chat/completions', {
//   //   method: 'POST',
//   //   headers: {
//   //     'Content-Type': 'application/json',
//   //     mode: 'smart'
//   //   },
//   //   body: JSON.stringify({
//   //     model: 'gpt-4',
//   //     messages: [
//   //       {
//   //         role: 'user',
//   //         content: `Estoy haciendo scrapping de una documentacion y todos sus links, tengo estos links\n${JSON.stringify(
//   //           links,
//   //           null,
//   //           2
//   //         )}\respondeme con solamente una array de los links utiles para scrapear\npor ejemplo: ["https://react.dev/reference/react", "https://react.dev/reference/react/useCallback", "https://react.dev/reference/react/useEffect"]\nno ponga ninguna otra cosa`
//   //       }
//   //     ],
//   //     stream: false
//   //   })
//   // })

//   // const data = await res.json()
//   // links = JSON.parse(data.text)

//   if (!Array.isArray(links)) return

//   for await (const link of links) {
//     if (link) {
//       await scrapper(link)
//     }
//   }
// }

// main()

// **********************************Scraping 2 alternativa al primero, cumple la misma funcion en base a paginas similares**************************************
import * as cheerio from 'cheerio';
import Crawler from 'crawler';
import { mkdir, appendFile } from 'fs/promises';
import { URL } from 'url';

class WebScraper {
    constructor() {
        this.visitedUrls = new Set();
        this.baseUrl = null;
        this.crawler = null;
        this.globalLineFrequency = {};
        this.extractedTitles = new Set(); // Track unique titles
    }

    extractTitles($, element) {
        const titleSelectors = [
            // HTML heading tags
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            
            // Tailwind specific title classes
            '.text-2xl', '.text-xl', '.text-lg', '.text-md', 
            '.font-bold', '.font-semibold',
            
            // Potential heading selectors
            '[class*="text-"][class*="font-bold"]',
            '[class*="text-"][class*="font-semibold"]',
            
            // Documentation specific selectors
            '.prose h1', '.prose h2', '.prose h3', 
            '.mdx-content h1', '.mdx-content h2', '.mdx-content h3',
            
            // Additional robust selectors
            '[role="heading"]'
        ].join(', ');
        
        const titles = [];
        
        $(titleSelectors, element).each((_, el) => {
            const $el = $(el);
            const headingText = $el.text().trim();
            
            // Evitar títulos muy cortos o vacíos
            if (headingText && headingText.length > 2 && !this.extractedTitles.has(headingText)) {
                this.extractedTitles.add(headingText);
                titles.push(headingText);
            }
        });

        return titles;
    }

    extractStructuredContent($, element) {
        let content = '';
        
        // Selectores para tablas de contenido
        const tocSelectors = [
            '.table-of-contents', 
            '.toc', 
            '#table-of-contents', 
            '#toc', 
            '[class*="table-of-contents"]',
            '[class*="toc"]',
            'nav[aria-label="Table of contents"]',
            'nav[aria-label="Table of Contents"]',
            // Selectores específicos para diferentes frameworks y bibliotecas
            '.sidebar-nav',
            '.md-nav',
            '.nav-list'
        ];

        // Extraer tabla de contenido
        const tocElements = $(tocSelectors.join(', '));
        if (tocElements.length > 0) {
            content += "# Table of Contents\n";
            
            tocElements.find('a, li').each((_, el) => {
                const $el = $(el);
                const linkText = $el.text().trim();
                const href = $el.attr('href');
                
                // Determinar la profundidad basada en el elemento padre
                const depth = $el.parents().length;
                const indentation = '  '.repeat(Math.min(depth, 3));
                
                if (linkText) {
                    // Si hay un href, agregar el enlace. Si no, solo el texto
                    if (href) {
                        content += `${indentation}- [${linkText}](${href})\n`;
                    } else {
                        content += `${indentation}- ${linkText}\n`;
                    }
                }
            });
            
            content += "\n---\n\n";  // Separador después de la tabla de contenido
        }
        
        // Extraer títulos
        const titles = this.extractTitles($, element);
        titles.forEach(title => {
            content += `\n# ${title}\n`;
        });

        // Extraer otro contenido
        element.find('*').each((_, el) => {
            const $el = $(el);
            
            if ($el.is('pre, code')) {
                const codeText = $el.text().trim();
                if (codeText) {
                    content += `\n\`\`\`\n${codeText}\n\`\`\`\n`;
                }
            }
            else if ($el.is('p')) {
                const paragraphText = $el.text().trim();
                if (paragraphText) {
                    content += `\n${paragraphText}\n`;
                }
            }
            else if ($el.is('li')) {
                const listItemText = $el.text().trim();
                if (listItemText) {
                    content += `\n- ${listItemText}\n`;
                }
            }
        });

        return content
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    }

    async initializeCrawler() {
        this.crawler = new Crawler({
            maxConnections: 3,
            rateLimit: 1000,
            skipDuplicates: true,
            jQuery: false,  // Deshabilitar jQuery nativo
            callback: async (error, res, done) => {
                if (error) {
                    console.error(`Error crawling ${res.options.url}:`, error);
                    done();
                    return;
                }

                const url = res.options.url;
                if (!url.startsWith(this.baseUrl)) {
                    done();
                    return;
                }

                // Usar Cheerio para parsear HTML
                let $ = null;
                try {
                    $ = cheerio.load(res.body || '');
                } catch (parseError) {
                    console.error(`Error parsing HTML for ${url}:`, parseError);
                    done();
                    return;
                }

                // Verificar si es contenido HTML
                if (!$.html() || $.html().trim() === '') {
                    console.log(`No HTML content found for ${url}`);
                    done();
                    return;
                }

                // Remover elementos no deseados con más selectores
                $('script, style, nav, footer, .navigation, .menu, .sidebar, .toc, #sidebar, #toc, .code-example').remove();

                // Mejorar la selección del contenido principal
                const mainContentSelectors = [
                    '#docs-content', 
                    '.content', 
                    '.main-content', 
                    'article', 
                    'main', 
                    '.documentation', 
                    '[class*="prose"]',
                    '.mdx-content'
                ].join(', ');

                let content = '';
                const mainContent = $(mainContentSelectors);
                
                if (mainContent.length > 0) {
                    content = this.extractStructuredContent($, mainContent);
                } else {
                    // Si no hay contenedor principal, extraer del body
                    content = this.extractStructuredContent($, $('body'));
                }

                if (!content.trim()) {
                    console.log(`No content extracted from ${url}`);
                    done();
                    return;
                }

                try {
                    const baseDir = `out/${new URL(this.baseUrl).hostname}`;
                    await mkdir(baseDir, { recursive: true });

                    const fileName = `${baseDir}/content.txt`;
                    const formattedContent = `URL: ${url}\n\n${content}\n\n${'='.repeat(50)}\n`;

                    await appendFile(fileName, formattedContent);
                    console.log(`Scraped ${url} and appended to ${fileName}`);

                    // Procesar nuevos enlaces
                    $('a').each((_, element) => {
                        const href = $(element).attr('href');
                        if (!href) return;

                        try {
                            const fullUrl = new URL(href, url).href;
                            if (fullUrl.startsWith(this.baseUrl) && 
                                !this.visitedUrls.has(fullUrl) &&
                                !fullUrl.match(/\.(pdf|jpg|jpeg|png|gif|css|js)$/i) &&
                                !fullUrl.includes('#') &&
                                !fullUrl.includes('?')) {
                                this.visitedUrls.add(fullUrl);
                                this.crawler.queue(fullUrl);
                            }
                        } catch (e) {
                            // Ignorar URLs inválidas
                        }
                    });
                } catch (writeError) {
                    console.error(`Error writing content for ${url}:`, writeError);
                }

                done();
            }
        });

        return this.crawler;
    }

    async scrape(url) {
        this.baseUrl = url.endsWith('/') ? url : url + '/';
        this.visitedUrls.add(this.baseUrl);
        
        const crawler = await this.initializeCrawler();
        crawler.queue(this.baseUrl);

        return new Promise((resolve) => {
            crawler.on('drain', () => {
                console.log('Crawling completed');
                console.log('Unique titles found:', this.extractedTitles.size);
                
                // Imprimir todos los títulos encontrados
                console.log('Títulos encontrados:', 
                    Array.from(this.extractedTitles).sort()
                );
                
                resolve();
            });
        });
    }
}

async function main() {
    const url = process.argv[2];
    if (!url) {
        console.error('Please provide a URL as a command-line argument.');
        process.exit(1);
    }

    const scraper = new WebScraper();
    await scraper.scrape(url);
}

main().catch(console.error);
// *********************************Scrpapeer sin footer y nav ***************************************************
// import { mkdir, writeFile } from 'fs/promises';
// import { dirname } from 'node:path';
// import { chromium } from 'playwright-extra';
// import stealth from 'puppeteer-extra-plugin-stealth';

// chromium.use(stealth());

// let fileNumber = 1;
// let visitedUrls = new Set();

// const scrapper = async (url) => {
//   if (visitedUrls.has(url) || !url.startsWith('http')) {
//     return;
//   }

//   visitedUrls.add(url);

//   const browser = await chromium.launch({ headless: false });
//   const page = await browser.newPage();

//   try {
//     await page.goto(url, { waitUntil: 'networkidle' });
//   } catch (error) {
//     console.error(`Error navigating to ${url}:`, error);
//     await browser.close();
//     return;
//   }

//   try {
//     await page.waitForSelector('body', { timeout: 3000 });
//   } catch (error) {
//     console.error(`Timeout waiting for body on ${url}:`, error);
//     await browser.close();
//     return;
//   }

//   let links;
//   try {
//     links = await page.evaluate(() => {
//       const anchors = document.querySelectorAll('a');
//       console.log(page.evaluate)

//       document.querySelectorAll('script, style, nav, button, .StripeShellTerminal').forEach(el => el.remove());
//       document.querySelectorAll('button.CodeBlock-extralines').forEach(codeBlock => codeBlock.click());

//       return Array.from(anchors).map(anchor => anchor.href);
//     });
//   } catch (error) {
//     console.error(`Error executing page.evaluate() on ${url}:`, error);
//     await browser.close();
//     return;
//   }

//   links = [
//     ...new Set(
//       links
//         .filter(Boolean)
//         .map(link => {
//           try {
//             const url = new URL(link);
//             return url.origin + url.pathname;
//           } catch (err) {
//             return null;
//           }
//         })
//         .filter(Boolean)
//     )
//   ];

//   var content;
//   try {
//     await page.evaluate(() => {
//       document.querySelectorAll('footer, .docs-navigation-list').forEach(el => el.remove());
//     });

//     content = await page.evaluate(async () => {
//       const walkDOM = (node, func) => {
//         func(node);
//         node = node.firstChild;
//         // alert("primero",node)
//         while (node) {
//           walkDOM(node, func);
//           node = node.nextSibling;
//           // alert("segundo",node)
        
//         }
//         // alert("jaja",content)
        
//       };
     

//       const isBlockElement = (node) => {
//         const blockElements = [
//           'DIV', 'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'LI', 'PRE',
//           'ADDRESS', 'BLOCKQUOTE', 'DL', 'FIELDSET', 'FORM', 'HR', 'TABLE', 'ARTICLE', 'CODE', 'SPAN', 'LABEL', 'A'
//         ];
//         return blockElements.includes(node.nodeName);
//       };

//       let textContent = '';
//       walkDOM(document.body, function (node) {
//         if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '') {
//           textContent += node.textContent + '\n';
//           alert(100000)(node.textContent)
//           if (node.parentNode && isBlockElement(node.parentNode)) {
//             textContent += '\n';
//           }
//         }
//       });

//       return textContent;
//     });
//   } catch (error) {
//     console.error(`Error executing page.evaluate() for content on ${url}:`, error);
//     await browser.close();
//     return;
//   }
  
//   // alert(content)
//   // console.log(content)

//   const fileName = `out/${new URL(url).host}/${fileNumber}${new URL(url).pathname.replaceAll('/', '-')}.txt`;
//   const dir = dirname(fileName);

//   try {
//     await mkdir(dir, { recursive: true });
//     await writeFile(fileName, content);
//     fileNumber++;
//     console.log(`Scraped ${url}`);
//   } catch (error) {
//     console.error(`Error writing file ${fileName}:`, error);
//   } finally {
//     await page.close();
//     await browser.close();
//   }

//   return links;
// };

// const main = async () => {
//   const url = process.argv[2];
//   if (!url) {
//     console.error('Please provide a URL as a command-line argument.');
//     process.exit(1);
//   }

//   let links = await scrapper(url);

//   if (!Array.isArray(links)) return;

//   for await (const link of links) {
//     if (link) {
//       await scrapper(link);
//     }
//   }
// };

// main();

// ********************************** SCRAPING 3 a prueba**********************************************************

// import { mkdir, writeFile } from 'fs/promises';
// import { dirname } from 'node:path';
// import { chromium } from 'playwright-extra';
// import stealth from 'puppeteer-extra-plugin-stealth';

// chromium.use(stealth());

// let fileNumber = 1;
// let visitedUrls = new Set();

// const scrapper = async (url) => {
//   if (visitedUrls.has(url) || !url.startsWith('http')) {
//     return;
//   }

//   visitedUrls.add(url);

//   const browser = await chromium.launch({ headless: false });
//   const page = await browser.newPage();

//   try {
//     await page.goto(url, { waitUntil: 'networkidle' });
//     await page.waitForSelector('body', { timeout: 10000 });

//     let content = await scrapeMainContent(page);
//     content += await scrapeSpecialNav(page);

//     const fileName = `out/${new URL(url).host}/${fileNumber}${new URL(url).pathname.replaceAll('/', '-')}.txt`;
//     const dir = dirname(fileName);

//     try {
//       await mkdir(dir, { recursive: true });
//       await writeFile(fileName, content);
//       fileNumber++;
//       console.log(`Scraped ${url}`);
//     } catch (error) {
//       console.error(`Error writing file ${fileName}:`, error);
//     }

//     const links = await page.evaluate(() => {
//       return Array.from(document.querySelectorAll('a'))
//         .map(a => a.href)
//         .filter(href => href.startsWith('http'));
//     });

//     await page.close();
//     await browser.close();

//     return links;
//   } catch (error) {
//     console.error(`Error in scrapper for ${url}:`, error);
//     await page.close();
//     await browser.close();
//     return [];
//   }
// };

// const scrapeMainContent = async (page) => {
//   return await page.evaluate(() => {
//     document.querySelectorAll('script, style, nav, button, .StripeShellTerminal').forEach(el => el.remove());
//     document.querySelectorAll('button.CodeBlock-extralines').forEach(codeBlock => codeBlock.click());
//     document.querySelectorAll('footer, .docs-navigation-list').forEach(el => el.remove());

//     const walkDOM = (node, func) => {
//       func(node);
//       node = node.firstChild;
//       while (node) {
//         walkDOM(node, func);
//         node = node.nextSibling;
//       }
//     };

//     const isBlockElement = (node) => {
//       const blockElements = [
//         'DIV', 'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'LI', 'PRE',
//         'ADDRESS', 'BLOCKQUOTE', 'DL', 'FIELDSET', 'FORM', 'HR', 'TABLE', 'ARTICLE', 'CODE', 'SPAN', 'LABEL', 'A'
//       ];
//       return blockElements.includes(node.nodeName);
//     };

//     let textContent = '';
//     walkDOM(document.body, function (node) {
//       if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '') {
//         textContent += node.textContent + '\n';
//         if (node.parentNode && isBlockElement(node.parentNode)) {
//           textContent += '\n';
//         }
//       }
//     });

//     return textContent;
//   });
// };

// const scrapeSpecialNav = async (page) => {
//   const navSelector = '.sl-panel.sl-outline-none.sl-w-full.sl-rounded-lg';
//   const navExists = await page.$(navSelector);

//   let navContent = '';

//   if (navExists) {
//     navContent += '\n\n--- Special Nav Content ---\n\n';

//     const navItems = await page.$$(`${navSelector} .sl-panel__titlebar`);

//     for (let i = 0; i < navItems.length; i++) {
//       const item = navItems[i];
      
//       try {
//         // Click on the nav item
//         await item.click();
//         await page.waitForTimeout(1000); // Wait for content to load

//         // Get the title of the nav item
//         let title = 'Untitled Section';
//         try {
//           title = await item.$eval('span', el => el.textContent);
//         } catch (error) {
//           console.warn('Could not find title for nav item, using default.');
//         }
//         navContent += `\n--- ${title} ---\n`;

//         // Check if there's a dropdown
//         const dropdownButton = await item.$('button[aria-haspopup="true"]');
//         if (dropdownButton) {
//           await dropdownButton.click();
//           await page.waitForTimeout(500);

//           const dropdownItems = await page.$$('.sl-dropdown__menu-item');
//           for (const dropItem of dropdownItems) {
//             await dropItem.click();
//             await page.waitForTimeout(500);
//             try {
//               const dropdownContent = await page.$eval(`${navSelector} .sl-panel__content`, el => el.innerText);
//               navContent += `\n${dropdownContent}\n`;
//             } catch (error) {
//               console.warn('Could not find content for dropdown item.');
//             }
//           }
//         } else {
//           // If no dropdown, just get the content
//           try {
//             const content = await page.$eval(`${navSelector} .sl-panel__content`, el => el.innerText);
//             navContent += `\n${content}\n`;
//           } catch (error) {
//             console.warn('Could not find content for nav item.');
//           }
//         }
//       } catch (error) {
//         console.warn(`Error processing nav item: ${error.message}`);
//       }
//     }
//   }

//   return navContent;
// };

// const main = async () => {
//   const url = process.argv[2];
//   if (!url) {
//     console.error('Please provide a URL as a command-line argument.');
//     process.exit(1);
//   }

//   let links = await scrapper(url);

//   if (!Array.isArray(links)) return;

//   for await (const link of links) {
//     if (link) {
//       await scrapper(link);
//     }
//   }
// };

// main();

// **********************Scraping para obtener link********************** */
// scraping que interactua con botones de dropdown en caso de tener el menu nav para obtener solo los links 


// import { chromium } from 'playwright-extra'
// import stealth from 'puppeteer-extra-plugin-stealth'
// import fs from 'fs/promises'

// chromium.use(stealth())

// let visitedUrls = new Set() // set of visited URLs
// // NUEVO: Array para almacenar todos los enlaces únicos
// let allLinks = []

// const scrapeMenu = async (page) => {
//   return await page.evaluate(async () => {
//     console.log('Starting menu scraping...')

//     const waitForElement = (selector, timeout = 5000) => {
//       return new Promise((resolve) => {
//         const startTime = Date.now()
//         const checkElement = () => {
//           const element = document.querySelector(selector)
//           if (element) {
//             resolve(element)
//           } else if (Date.now() - startTime > timeout) {
//             console.log(`Timeout waiting for ${selector}`)
//             resolve(null)
//           } else {
//             setTimeout(checkElement, 100)
//           }
//         }
//         checkElement()
//       })
//     }

//     let nav = await waitForElement('.menu')
//     if (!nav) {
//       console.log('Menu not found. Trying alternative selectors...')
//       const alternativeSelectors = ['nav', '#navigation', '.navigation', '#menu']
//       for (const selector of alternativeSelectors) {
//         const element = await waitForElement(selector)
//         if (element) {
//           console.log(`Found navigation using selector: ${selector}`)
//           nav = element
//           break
//         }
//       }
//     }

//     if (!nav) {
//       console.log('Navigation element not found. Dumping page content:')
//       console.log(document.body.innerHTML)
//       return []
//     }

//     const links = new Set()

//     const processElement = async (element) => {
//       const link = element.querySelector('a')
//       const btn = element.querySelector('button')

//       if (link) {
//         console.log('Found link:', link.href)
//         links.add(link.href)
//       }

//       if (btn) {
//         console.log('Found button, clicking...')
//         btn.click()
//         await new Promise((res) => setTimeout(res, 1000))
//       }

//       const childElements = element.children
//       console.log(`Processing ${childElements.length} child elements`)
//       for (const child of childElements) {
//         await processElement(child)
//       }
//     }

//     await processElement(nav)

//     console.log(`Scraping complete. Found ${links.size} links`)
//     return Array.from(links)
//   })
// }

// const scrapeContent = async (page) => {
//   return await page.evaluate(() => {
//     const content = document.querySelector('main') || document.body
//     return content.innerText
//   })
// }

// const scrapper = async (url, browser) => {
//   if (visitedUrls.has(url) || !url.startsWith('http')) {
//     return []
//   }

//   visitedUrls.add(url)

//   const page = await browser.newPage()

//   try {
//     console.log(`Navigating to ${url}`)
//     await page.goto(url, { waitUntil: 'networkidle', timeout: 9000 })

//     console.log('Page loaded, starting scraping')
//     const links = await scrapeMenu(page)

//     console.log(`Scraped menu links from ${url}:`, links)

//     // MODIFICADO: Añadir los nuevos enlaces a allLinks
//     allLinks = [...new Set([...allLinks, ...links])]

//     const content = await scrapeContent(page)
//     console.log(`Scraped content from ${url}`)

//     const fileName = url.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '.txt'
//     await fs.writeFile(fileName, content)
//     console.log(`Saved content to ${fileName}`)

//     return links
//   } catch (error) {
//     console.error(`Error processing ${url}:`, error)
//     return []
//   } finally {
//     await page.close()
//   }
// }

// const main = async () => {
//   const url = process.argv[2]
//   if (!url) {
//     console.error('Please provide a URL as a command-line argument.')
//     process.exit(1)
//   }

//   const browser = await chromium.launch({ headless: false })

//   try {
//     let linksToVisit = [url]
//     while (linksToVisit.length > 0) {
//       const currentUrl = linksToVisit.shift()
//       console.log(`Processing ${currentUrl}`)
//       const newLinks = await scrapper(currentUrl, browser)
//       linksToVisit = [...new Set([...linksToVisit, ...newLinks.filter(link => !visitedUrls.has(link))])]
//       console.log(`Links to visit: ${linksToVisit.length}`)
//     }

//     // NUEVO: Guardar todos los enlaces en un archivo JSON
//     await fs.writeFile('all_links.json', JSON.stringify(allLinks, null, 2))
//     console.log('All links saved to all_links.json')

//     // NUEVO: Mostrar todos los enlaces en la consola
//     console.log('All scraped links:')
//     console.log(JSON.stringify(allLinks, null, 2))

//   } catch (error) {
//     console.error('An error occurred during scraping:', error)
//   } finally {
//     await browser.close()
//   }
// }

// main()

// ***************************Scraping por link*********************************************************

// import { mkdir, writeFile } from 'fs/promises'
// import { dirname } from 'node:path'
// import { chromium } from 'playwright-extra'
// import stealth from 'puppeteer-extra-plugin-stealth'

// chromium.use(stealth())

// let fileNumber = 1
// let visitedUrls = new Set()

// const scrapper = async (url) => {
//   if (visitedUrls.has(url) || !url.startsWith('http')) {
//     return
//   }

//   visitedUrls.add(url)

//   const browser = await chromium.launch({ headless: false })
//   const page = await browser.newPage()

//   try {
//     await page.goto(url, { waitUntil: 'load' })
//   } catch (error) {
//     console.error(`Error navigating to ${url}:`, error)
//     await browser.close()
//     return
//   }

//   let links
//   try {
//     links = await page.evaluate(() => {
//       const anchors = document.querySelectorAll('a')

//       document.querySelectorAll('script').forEach((script) => script.remove())
//       document.querySelectorAll('style').forEach((style) => style.remove())
//       document.querySelectorAll('a').forEach((anchor) => anchor.remove())
//       document.querySelectorAll('nav').forEach((nav) => nav.remove())

//       document
//         .querySelectorAll('button.CodeBlock-extralines')
//         .forEach((codeBlock) => codeBlock.click())

//       document.querySelectorAll('.StripeShellTerminal').forEach((terminal) => terminal.remove())

//       document.querySelectorAll('button').forEach((button) => button.remove())

//       return Array.from(anchors).map((anchor) => anchor.href)
//     })
//   } catch (error) {
//     console.error(`Error executing page.evaluate() on ${url}:`, error)
//     await browser.close()
//     return
//   }

//   links = [
//     ...new Set(
//       links
//         .filter(Boolean)
//         .map((link) => {
//           try {
//             const url = new URL(link)
//             return url.origin + url.pathname
//           } catch (err) {
//             return null
//           }
//         })
//         .filter(Boolean)
//     )
//   ]

//   const content = await page.evaluate(() => {
//     const walkDOM = (node, func) => {
//       func(node)
//       node = node.firstChild
//       while (node) {
//         walkDOM(node, func)
//         node = node.nextSibling
//       }
//     }

//     const isBlockElement = (node) => {
//       const blockElements = [
//         'DIV',
//         'P',
//         'H1',
//         'H2',
//         'H3',
//         'H4',
//         'H5',
//         'H6',
//         //'OL',
//         'UL',
//         'LI',
//         'PRE',
//         'ADDRESS',
//         'BLOCKQUOTE',
//         'DL',
//         'FIELDSET',
//         'FORM',
//         'HR',
//         //'NOSCRIPT',
//         'TABLE',
//         'ARTICLE',
//         'PRE',
//         'CODE',
//         'SPAN',
//         'LABEL',
//         'A',
//         'HREF',
//         'CODE',
//         'SPAN',
//         'PRE',
//         'BOTTON',
//         'ASIDE',
//       ]
//       return blockElements.includes(node.nodeName)
//     }

//     let textContent = ''
//     walkDOM(document.body, function (node) {
//       if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '') {
//         textContent += node.textContent + '\n'
//         if (node.parentNode && isBlockElement(node.parentNode)) {
//           textContent += '\n'
//         }
//       }
//     })

//     return textContent
//   })

//   const fileName = `out/${new URL(url).host}/${fileNumber}${new URL(url).pathname.replaceAll(
//     '/',
//     '-'
//   )}.txt`

//   const dir = dirname(fileName)

//   try {
//     await mkdir(dir, { recursive: true })
//   } catch (error) {
//     if (error.code !== 'EEXIST') throw error
//   }

//   await writeFile(fileName, content)
//   fileNumber++

//   console.log(`scraped ${url}`)

//   await page.close()
//   await browser.close()

//   return links
// }

// const main = async () => {
//   const links = [
//     "https://apidocs.finneg.com/docs/compras/eqg8i6nnurnkv-obtiene-orden-de-compra",
//     "https://apidocs.finneg.com/docs/compras/tdv7r8r7w0c79-obtiene-recepcion-de-compra"
//   ]

//   for await (const link of links) {
//     if (link) {
//       await scrapper(link)
//     }
//   }
// }

// main()
