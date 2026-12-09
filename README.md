# C# + POO · Clase 1 (versión pixel art)

Presentación HTML animada con estilo retro de 8 bits, convertida desde `Clase1_CSharp_POO_nueva.pdf`.
Son 11 diapositivas. Se quitó la diapositiva "Nivel 3: Línea por línea" del original.

## Controles

| Acción | Tecla / gesto |
|---|---|
| Siguiente | `→` `Espacio` `Enter` clic derecho de la pantalla, deslizar a la izquierda |
| Anterior | `←` `Retroceso` clic en el 30 % izquierdo, deslizar a la derecha |
| Inicio / Fin | `Home` / `End` |
| Pantalla completa | `F` |

Se puede abrir una diapositiva concreta con `#N` en la URL, por ejemplo `index.html#6`.

## Ejecutar en local

Abrir `index.html` en el navegador, o servir la carpeta:

```
npx serve .
```

## Desplegar en Vercel

1. En Vercel: **Add New → Project** e importar este repositorio.
2. *Framework Preset*: **Other**. No hay build ni carpeta de salida (deja *Output Directory* vacío).
3. **Deploy**.

Es un sitio estático sin dependencias. Las fuentes (Press Start 2P y VT323, licencia OFL) están en `fonts/`.
