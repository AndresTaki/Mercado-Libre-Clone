@echo off
echo Creando carpeta de imagenes...
mkdir "C:\Users\Andres\OneDrive\Desktop\ARquitectura\docs\img" 2>nul
echo Moviendo imagenes generadas...
copy /Y /B "C:\Users\Andres\.gemini\antigravity-ide\brain\99fc8962-54f2-48b3-8134-bd50b5ba32be\hexagonal_es_1784322128716.png" "C:\Users\Andres\OneDrive\Desktop\ARquitectura\docs\img\arquitectura.png"
copy /Y /B "C:\Users\Andres\.gemini\antigravity-ide\brain\99fc8962-54f2-48b3-8134-bd50b5ba32be\despliegue_es_1784322138122.png" "C:\Users\Andres\OneDrive\Desktop\ARquitectura\docs\img\despliegue.png"
echo ¡Imagenes movidas exitosamente!
pause
