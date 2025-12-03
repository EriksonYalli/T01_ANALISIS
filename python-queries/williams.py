import pandas as pd
import numpy as np


def obtener_columna(datos, prefijo):
    """Obtiene el nombre de la columna que comienza con el prefijo dado.

    Si no se encuentra por prefijo, busca por substring (palabra clave) dentro
    de los nombres de columna para mayor tolerancia a variaciones.
    """
    columnas = datos.columns.tolist()
    # Buscar por prefijo exacto primero
    for col in columnas:
        if str(col).startswith(prefijo):
            return col
    # Si no se encontró por prefijo, intentar búsqueda por palabra dentro del nombre
    pref_lower = str(prefijo).lower()
    for col in columnas:
        if pref_lower in str(col).lower():
            return col
    return None


def mostrar_menu(opciones, titulo):
    """Muestra un menú interactivo y devuelve la opción elegida."""
    print(f"\n{titulo}")
    print("-" * len(titulo))
    for i, opcion in enumerate(opciones, 1):
        print(f"{i}. {opcion}")
    while True:
        try:
            seleccion = int(input("\nSelecciona una opción (número): "))
            if 1 <= seleccion <= len(opciones):
                return opciones[seleccion - 1]
        except ValueError:
            pass
        print("⚠ Por favor, ingresa un número válido")


def aplicar_filtro(datos, columna, valor, nombre_filtro):
    """Filtra `datos` por `columna == valor` salvo que `valor` indique 'Todas'.

    Devuelve el DataFrame filtrado y muestra el número de registros.
    """
    if valor == 'Todas' or valor == 'all':
        print(f"\n✓ Mostrando datos para todas las opciones")
        return datos
    datos_filtrados = datos[datos[columna].astype(str).str.contains(str(valor), case=False, na=False)]
    print(f"\n✓ Filtrando por {nombre_filtro}: {valor}")
    print(f"  Registros seleccionados: {len(datos_filtrados)}")
    return datos_filtrados

def analisis_nivel_estudios_institucion():
    """
    ANÁLISIS DE NIVEL DE ESTUDIOS E INSTITUCIÓN
    
    Este análisis muestra:
    - Qué nivel de estudios prefieren (universidad, instituto, etc.)
    - Qué tipo de institución eligen (pública, privada)
    - Cómo se relacionan estos factores con presupuesto y ubicación
    """
    print("=" * 70)
    print("ANÁLISIS WILLIAMS - Nivel de Estudios e Institución")
    print("=" * 70)
    
    # ===================================================================
    # PASO 1: Cargar los datos desde el archivo Excel
    # ===================================================================
    try:
        datos = pd.read_excel('Encuesta de Intereses para Educación Superior_ Toma de Decisionesrespuestas2.xlsx')
        print(f"\n✓ Datos cargados exitosamente: {len(datos)} registros")
    except FileNotFoundError:
        print("\n✗ Error: Archivo de datos no encontrado")
        print("Asegúrate de que el archivo Excel esté en la carpeta raíz del proyecto")
        return
    
    # ===================================================================
    # PASO 2: Aplicar filtro interactivo por grado
    # ===================================================================
    columna_grado = obtener_columna(datos, '2.')
    opciones_grado = sorted(datos[columna_grado].dropna().unique().tolist())
    # Asegurar que exista una opción para mostrar todos los registros
    if 'Todas' not in opciones_grado:
        opciones_grado.insert(0, 'Todas')
    filtro_grado = mostrar_menu(opciones_grado, "FILTRAR POR GRADO")
    
    # Aplicar el filtro
    datos = aplicar_filtro(datos, columna_grado, filtro_grado, "Grado")
    
    # ===================================================================
    # PASO 3: Aplicar filtro interactivo por fecha
    # ===================================================================
    columna_fecha = obtener_columna(datos, 'Marca')  # Marca temporal
    if columna_fecha and columna_fecha in datos.columns:
        # Convertir a datetime si no lo está
        datos[columna_fecha] = pd.to_datetime(datos[columna_fecha], errors='coerce')
        
        # Extraer fechas únicas (solo la fecha, sin hora)
        datos['fecha_solo'] = datos[columna_fecha].dt.date
        opciones_fecha = sorted(datos['fecha_solo'].dropna().unique().tolist(), reverse=True)
        opciones_fecha_str = [str(f) for f in opciones_fecha]
        
        if 'Todas' not in opciones_fecha_str:
            opciones_fecha_str.insert(0, 'Todas')
        
        filtro_fecha = mostrar_menu(opciones_fecha_str, "FILTRAR POR FECHA")
        
        # Aplicar el filtro de fecha
        if filtro_fecha != 'Todas':
            datos = datos[datos['fecha_solo'].astype(str) == filtro_fecha]
            print(f"\n✓ Filtrando por Fecha: {filtro_fecha}")
            print(f"  Registros seleccionados: {len(datos)}")
    else:
        filtro_fecha = 'Todas'
    
    # ===================================================================
    # PASO 4: Aplicar filtro interactivo por género
    # ===================================================================
    columna_genero = obtener_columna(datos, '3.')
    opciones_genero = sorted(datos[columna_genero].dropna().unique().tolist())
    # Asegurar que exista una opción para mostrar todos los registros
    if 'Todas' not in opciones_genero:
        opciones_genero.insert(0, 'Todas')
    filtro_genero = mostrar_menu(opciones_genero, "FILTRAR POR GÉNERO")
    
    # Aplicar el filtro
    datos = aplicar_filtro(datos, columna_genero, filtro_genero, "Género")
    
    # Guardar los valores de los filtros para el resumen final
    filtros_aplicados = {
        'Grado': filtro_grado,
        'Fecha': filtro_fecha,
        'Género': filtro_genero
    }
    
    # ===================================================================
    # ANÁLISIS 1: Nivel de Estudios Deseado
    # ===================================================================
    print("\n" + "─" * 70)
    print("1. NIVEL DE ESTUDIOS DESEADO")
    print("─" * 70)
    
    columna_nivel = obtener_columna(datos, '6.')
    distribucion_nivel = datos[columna_nivel].value_counts()
    
    for nivel, cantidad in distribucion_nivel.items():
        porcentaje = (cantidad / len(datos)) * 100
        barra = '█' * int(porcentaje / 2)  # Barra visual
        print(f"{nivel:<20} | {cantidad:3d} estudiantes ({porcentaje:5.1f}%) {barra}")
    
    # ===================================================================
    # ANÁLISIS 2: Tipo de Institución Preferida
    # ===================================================================
    print("\n" + "─" * 70)
    print("2. TIPO DE INSTITUCIÓN PREFERIDA")
    print("─" * 70)
    
    columna_tipo_inst = obtener_columna(datos, '7.')
    distribucion_tipo = datos[columna_tipo_inst].value_counts()
    
    for tipo, cantidad in distribucion_tipo.items():
        porcentaje = (cantidad / len(datos)) * 100
        barra = '█' * int(porcentaje / 2)  # Barra visual
        print(f"{tipo:<20} | {cantidad:3d} estudiantes ({porcentaje:5.1f}%) {barra}")
    
    # ===================================================================
    # ANÁLISIS 3: Nivel de Estudios vs Tipo de Institución
    # ===================================================================
    # Tabla cruzada que muestra cómo se relacionan ambas variables
    print("\n" + "─" * 70)
    print("3. NIVEL DE ESTUDIOS VS TIPO DE INSTITUCIÓN")
    print("─" * 70)
    
    tabla_nivel_tipo = pd.crosstab(datos[columna_nivel], datos[columna_tipo_inst], margins=True)
    print(tabla_nivel_tipo)
    
    # ===================================================================
    # ANÁLISIS 4: Nivel de Estudios vs Presupuesto Mensual
    # ===================================================================
    print("\n" + "─" * 70)
    print("4. NIVEL DE ESTUDIOS VS PRESUPUESTO MENSUAL")
    print("─" * 70)
    
    columna_presupuesto = obtener_columna(datos, '10.')
    tabla_nivel_presupuesto = pd.crosstab(datos[columna_nivel], datos[columna_presupuesto])
    print(tabla_nivel_presupuesto)
    
    # ===================================================================
    # ANÁLISIS 5: Tipo de Institución vs Factor Decisivo
    # ===================================================================
    print("\n" + "─" * 70)
    print("5. TIPO DE INSTITUCIÓN VS FACTOR DECISIVO (Top 6 factores)")
    print("─" * 70)
    
    columna_factor = obtener_columna(datos, '9.')
    # Obtener los 6 factores más mencionados
    top_6_factores = datos[columna_factor].value_counts().head(6).index
    
    # Crear tabla cruzada solo con esos 6 factores
    tabla_tipo_factor = pd.crosstab(
        datos[datos[columna_factor].isin(top_6_factores)][columna_tipo_inst],
        datos[datos[columna_factor].isin(top_6_factores)][columna_factor]
    )
    print(tabla_tipo_factor)
    
    # ===================================================================
    # ANÁLISIS 6: Nivel de Estudios por Distrito
    # ===================================================================
    print("\n" + "─" * 70)
    print("6. NIVEL DE ESTUDIOS POR DISTRITO (Top 8 distritos)")
    print("─" * 70)
    
    columna_distrito = obtener_columna(datos, '5.')
    # Obtener los 8 distritos con más estudiantes
    top_8_distritos = datos[columna_distrito].value_counts().head(8).index
    
    # Crear tabla cruzada solo con esos distritos
    tabla_distrito_nivel = pd.crosstab(
        datos[datos[columna_distrito].isin(top_8_distritos)][columna_distrito],
        datos[datos[columna_distrito].isin(top_8_distritos)][columna_nivel]
    )
    print(tabla_distrito_nivel)
    
    # ===================================================================
    # ANÁLISIS 7: Nivel de Estudios por Género
    # ===================================================================
    print("\n" + "─" * 70)
    print("7. NIVEL DE ESTUDIOS POR GÉNERO")
    print("─" * 70)
    
    # La columna de género ya la tenemos de antes (columna_genero)
    tabla_nivel_genero = pd.crosstab(datos[columna_nivel], datos[columna_genero], margins=True)
    print(tabla_nivel_genero)
    
    # ===================================================================
    # RESUMEN ESTADÍSTICO
    # ===================================================================
    print("\n" + "=" * 70)
    print("RESUMEN ESTADÍSTICO - NIVEL E INSTITUCIÓN")
    print("=" * 70)
    print(f"Total de registros analizados: {len(datos)}")
    print(f"\nFiltros aplicados:")
    for nombre_filtro, valor_filtro in filtros_aplicados.items():
        print(f"  - {nombre_filtro}: {valor_filtro if valor_filtro != 'Todas' else 'Ninguno (todos)'}")
    
    print(f"\nDistribución por nivel de estudios:")
    for nivel, cantidad in distribucion_nivel.items():
        print(f"  - {nivel}: {cantidad} ({cantidad/len(datos)*100:.1f}%)")
    
    print(f"\nDistribución por tipo de institución:")
    for tipo, cantidad in distribucion_tipo.items():
        print(f"  - {tipo}: {cantidad} ({cantidad/len(datos)*100:.1f}%)")
    print("=" * 70)

if __name__ == "__main__":
    analisis_nivel_estudios_institucion()
