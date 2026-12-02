# INFIHUILA Verifica

Aplicativo web de apoyo a la Oficina de Talento Humano para organizar la verificación de títulos universitarios de Colombia y del exterior, convalidaciones y tarjetas profesionales.

## Uso

Abra `index.html` o la dirección pública indicada por GitHub Pages. El aplicativo está desarrollado en HTML5, CSS y JavaScript, sin frameworks ni dependencias externas.

- **Consultas oficiales:** búsqueda y filtros sobre 89 rutas institucionales.
- **Mis verificaciones:** registro manual de resultados, evidencia, responsable y seguimiento.
- **Ruta de revisión:** pasos de trabajo y referencias oficiales.
- **Respaldo y ajustes:** exportación/importación JSON, exportación CSV, constancia para imprimir y descargas.

La consulta y la confirmación de un título se realizan en el portal de la institución competente. El aplicativo no verifica automáticamente títulos ni sustituye las decisiones de las autoridades.

## Publicación en GitHub Pages

Este repositorio contiene directamente los archivos estáticos que deben servirse. En **Settings → Pages**, configure **Deploy from a branch**, rama **main**, carpeta **/(root)**. El archivo `.nojekyll` permite servir los archivos directamente.

## Datos y acceso

La página es pública y no tiene inicio de sesión. El código publicado no contiene expedientes, datos personales ni credenciales.

Las revisiones se guardan en el almacenamiento local del navegador, bajo la clave `infihuila.verifica.v1`. No se envían a GitHub ni se sincronizan entre equipos. Los respaldos y exportaciones que genera la funcionaria pueden contener datos personales y deben conservarse en una ubicación institucional autorizada.

El almacenamiento se separa por origen y perfil del navegador. Los proyectos en distintas subrutas de `casz56.github.io` comparten origen; las subrutas no aíslan los registros frente a JavaScript de otros proyectos de esa cuenta.

Para trasladar revisiones desde la versión anterior o desde otro equipo, use **Respaldo y ajustes → Exportar respaldo JSON** en la copia de origen e importe ese archivo en la nueva copia. El borrado de los datos del navegador puede eliminar los registros locales.

## Archivos del sitio

| Archivo | Función |
| --- | --- |
| `index.html` | Estructura de la aplicación. |
| `styles.css`, `brand.css` | Diseño adaptable e identidad corporativa. |
| `app.js`, `core.js` | Interfaz, validación, registros y exportaciones. |
| `catalog.js`, `directorio-fuentes.json` | Directorio inicial de 89 fuentes. |
| `assets/` | Logos originales y registro de procedencia. |
| `descargas/INFIHUILA_Verifica.html` | Versión portátil con recursos integrados. |
| `descargas/INFIHUILA_Verifica_Codigo.zip` | Proyecto completo con instrucciones, pruebas y script de empaquetado. |

## Identidad corporativa

Se utilizan los logos originales y la paleta del [Planeador Comercial de INFIHUILA](https://casz56.github.io/Planeador-Comercial/): verde petróleo `#003F43`, turquesa `#006C72`, lima `#CCD400` y fondo `#F4F6F6`. La procedencia y las huellas de los recursos se documentan en `assets/identidad-corporativa.json`.

El catálogo inicial y la documentación se revisaron el 2 de diciembre de 2026. La disponibilidad y las condiciones de cada portal oficial pueden cambiar.
