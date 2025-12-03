import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns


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

    Esta versión solo informa y devuelve el DataFrame filtrado. Mantiene la
    interfaz esperada por los scripts existentes.
    """
    if valor == 'Todas' or valor == 'all':
        print(f"\n✓ Mostrando datos para todas las opciones")
        return datos
    datos_filtrados = datos[datos[columna].astype(str).str.contains(str(valor), case=False, na=False)]
    print(f"\n✓ Filtrando por {nombre_filtro}: {valor}")
    print(f"  Registros seleccionados: {len(datos_filtrados)}")
    return datos_filtrados

def analisis_demografia_localizacion():
    """
    ANÁLISIS DE PERFIL DEMOGRÁFICO Y LOCALIZACIÓN
    
    Este análisis muestra:
    - Distribución por edad y género
    - Ubicación geográfica (distritos)
    - Instituciones educativas de procedencia
    - Relación entre ubicación y preferencias
    """
    print("=" * 70)
    print("ANÁLISIS OSCAR - Perfil Demográfico y Localización")
    print("=" * 70)
    
    # ===================================================================
    # PASO 1: Cargar los datos desde el archivo Excel
    # ===================================================================
    try:
        # Corregir la ruta para que funcione desde la carpeta raíz del proyecto
        datos = pd.read_excel('Encuesta de Intereses para Educación Superior_ Toma de Decisionesrespuestas2.xlsx')
        print(f"\n✓ Datos cargados exitosamente: {len(datos)} registros")
    except FileNotFoundError:
        print("\n✗ Error: Archivo de datos no encontrado")
        print("Asegúrate de que el archivo Excel esté en la carpeta raíz del proyecto")
        return

    # ===================================================================
    # PASO 2: Aplicar filtro interactivo por mes
    # ===================================================================
    filtro_mes = 'Todos los meses'
    columna_fecha = obtener_columna(datos, 'Marca temporal')
    if columna_fecha is not None:
        # Convertir la columna de fecha a datetime y extraer el mes
        datos[columna_fecha] = pd.to_datetime(datos[columna_fecha])
        datos['Mes'] = datos[columna_fecha].dt.strftime('%B %Y')
        
        # Agregar opción "Todos los meses" al inicio
        opciones_mes = ['Todos los meses'] + sorted(datos['Mes'].dropna().unique().tolist())
        
        # Mostrar menú para filtro por mes
        print(f"\n📅 FILTRAR POR MES")
        print("-" * 30)
        print(f"0. {opciones_mes[0]}")
        for i, opcion in enumerate(opciones_mes[1:], 1):
            print(f"{i}. {opcion}")
        
        # Obtener selección del usuario
        while True:
            try:
                seleccion = int(input("\nSelecciona una opción (número): "))
                if 0 <= seleccion < len(opciones_mes):
                    filtro_mes = opciones_mes[seleccion]
                    break
            except ValueError:
                pass
            print("⚠ Por favor, ingresa un número válido")
        
        # Aplicar filtro por mes
        if filtro_mes == 'Todos los meses':
            print(f"\n✓ Mostrando datos para todos los meses")
        else:
            datos = aplicar_filtro(datos, 'Mes', filtro_mes, "Mes")
    
    # ===================================================================
    # PASO 3: Aplicar filtro interactivo por grado
    # ===================================================================
    filtro_grado = 'Todos los grados'
    columna_grado = obtener_columna(datos, '2.')
    if columna_grado is not None:
        # Agregar opción "Todos los grados" al inicio
        opciones_grado = ['Todos los grados'] + sorted(datos[columna_grado].dropna().unique().tolist())
        
        # Mostrar menú para filtro por grado
        print(f"\n🎓 FILTRAR POR GRADO")
        print("-" * 30)
        print(f"0. {opciones_grado[0]}")
        for i, opcion in enumerate(opciones_grado[1:], 1):
            print(f"{i}. {opcion}")
        
        # Obtener selección del usuario
        while True:
            try:
                seleccion = int(input("\nSelecciona una opción (número): "))
                if 0 <= seleccion < len(opciones_grado):
                    filtro_grado = opciones_grado[seleccion]
                    break
            except ValueError:
                pass
            print("⚠ Por favor, ingresa un número válido")
        
        # Aplicar filtro por grado
        if filtro_grado == 'Todos los grados':
            print(f"\n✓ Mostrando datos para todos los grados")
        else:
            datos = aplicar_filtro(datos, columna_grado, filtro_grado, "Grado")
    
    # ===================================================================
    # PASO 4: Aplicar filtro interactivo por institución
    # ===================================================================
    columna_institucion = obtener_columna(datos, '1.')
    if columna_institucion is None:
        print("⚠️  Columna de institución no encontrada; continuando sin filtro")
        filtro_institucion = 'all'
    else:
        # Agregar opción "Todas las instituciones" al inicio
        opciones_institucion = ['Todas las instituciones'] + sorted(datos[columna_institucion].dropna().unique().tolist())
        
        # Mostrar menú con numeración desde 0
        print(f"\n🏫 FILTRAR POR INSTITUCIÓN")
        print("-" * 30)
        print(f"0. {opciones_institucion[0]}")
        for i, opcion in enumerate(opciones_institucion[1:], 1):
            print(f"{i}. {opcion}")
        
        # Obtener selección del usuario
        while True:
            try:
                seleccion = int(input("\nSelecciona una opción (número): "))
                if 0 <= seleccion < len(opciones_institucion):
                    filtro_institucion = opciones_institucion[seleccion]
                    break
            except ValueError:
                pass
            print("⚠ Por favor, ingresa un número válido")
        
        # Aplicar filtro por institución
        if filtro_institucion == 'Todas las instituciones':
            print(f"\n✓ Mostrando datos para todas las instituciones")
            print(f"  Registros totales: {len(datos)}")
        else:
            datos = aplicar_filtro(datos, columna_institucion, filtro_institucion, "Institución")
    
    # ===================================================================
    # ANÁLISIS 1: Distribución por Edad
    # ===================================================================
    print("\n" + "─" * 70)
    print("1. DISTRIBUCIÓN POR EDAD")
    print("─" * 70)
    
    columna_edad = obtener_columna(datos, '4.')
    distribucion_edad = datos[columna_edad].value_counts().sort_index()
    
    for edad, cantidad in distribucion_edad.items():
        porcentaje = (cantidad / len(datos)) * 100
        barra = '█' * int(porcentaje)  # Barra visual proporcional al porcentaje
        print(f"{edad:2d} años | {cantidad:3d} estudiantes ({porcentaje:5.1f}%) {barra}")
    
    # Gráfico de distribución por edad
    plt.figure(figsize=(10, 6))
    plt.bar(distribucion_edad.index, distribucion_edad.values, color='#4472C4', edgecolor='black')
    plt.title('Distribución por Edad', fontsize=14, fontweight='bold')
    plt.xlabel('Edad (años)')
    plt.ylabel('Número de Estudiantes')
    plt.grid(axis='y', alpha=0.3)
    plt.tight_layout()
    plt.show()
    
    # ===================================================================
    # ANÁLISIS 2: Top 5 Distritos con Más Estudiantes
    # ===================================================================
    print("\n" + "─" * 70)
    print("2. TOP 5 DISTRITOS CON MÁS ESTUDIANTES")
    print("─" * 70)
    
    columna_distrito = obtener_columna(datos, '5.')
    top_5_distritos = datos[columna_distrito].value_counts().head(5)
    
    for indice, (distrito, cantidad) in enumerate(top_5_distritos.items(), 1):
        porcentaje = (cantidad / len(datos)) * 100
        print(f"{indice:2d}. {distrito:<30} | {cantidad:3d} estudiantes ({porcentaje:.1f}%)")
    
    # Gráfico horizontal de top 5 distritos
    plt.figure(figsize=(12, 6))
    plt.barh(top_5_distritos.index, top_5_distritos.values, color='#A349A4', edgecolor='black')
    plt.title('Top 5 Distritos', fontsize=14, fontweight='bold')
    plt.xlabel('Número de Estudiantes')
    plt.ylabel('Distrito')
    plt.grid(axis='x', alpha=0.3)
    plt.tight_layout()
    plt.show()
    
    # ===================================================================
    # ANÁLISIS 3: Tipo de Institución Preferida por Distrito
    # ===================================================================
    print("\n" + "─" * 70)
    print("3. TIPO DE INSTITUCIÓN PREFERIDA POR DISTRITO (Top 6)")
    print("─" * 70)
    
    columna_tipo_inst = obtener_columna(datos, '7.')
    # Obtener los 6 distritos con más estudiantes
    top_6_distritos = datos[columna_distrito].value_counts().head(6).index
    
    # Crear tabla cruzada para esos 6 distritos
    tabla_tipo_por_distrito = pd.crosstab(
        datos[datos[columna_distrito].isin(top_6_distritos)][columna_distrito],
        datos[datos[columna_distrito].isin(top_6_distritos)][columna_tipo_inst]
    )
    print(tabla_tipo_por_distrito)
    
    # Gráfico de barras apiladas para tipo de institución por distrito
    fig, ax = plt.subplots(figsize=(12, 6))
    # Reordenar columnas: Publica abajo (primero), Privada arriba (segundo)
    tabla_reordenada = tabla_tipo_por_distrito[['Publica', 'Privada']]
    tabla_reordenada.plot(kind='bar', stacked=True, 
                        color=['#4472C4', '#A349A4'], 
                        edgecolor='black', linewidth=0.5, ax=ax)
    ax.set_title('Tipo de Institución por Distrito', fontsize=14, fontweight='bold')
    ax.set_xlabel('Distrito')
    ax.set_ylabel('Número de Estudiantes')
    ax.tick_params(axis='x', rotation=45)
    ax.legend(title='Tipo', bbox_to_anchor=(1.05, 1), loc='upper left')
    ax.grid(axis='y', alpha=0.3)
    plt.tight_layout()
    plt.show()
    
    # ===================================================================
    # ANÁLISIS 4: Nivel de Estudios Deseado por Edad
    # ===================================================================
    print("\n" + "─" * 70)
    print("4. NIVEL DE ESTUDIOS DESEADO POR EDAD")
    print("─" * 70)
    
    columna_nivel = obtener_columna(datos, '6.')
    tabla_nivel_por_edad = pd.crosstab(datos[columna_edad], datos[columna_nivel])
    print(tabla_nivel_por_edad)
    
    # Gráfico de barras agrupadas para nivel de estudios por edad
    if not tabla_nivel_por_edad.empty:
        fig, ax = plt.subplots(figsize=(10, 6))
        tabla_nivel_por_edad.plot(kind='bar', 
                                color=['#4472C4', '#A349A4'], 
                                edgecolor='black', linewidth=0.5, ax=ax)
        ax.set_title('Nivel de Estudios Deseado por Edad', fontsize=14, fontweight='bold')
        ax.set_xlabel('Edad')
        ax.set_ylabel('Número de Estudiantes')
        ax.tick_params(axis='x', rotation=0)
        ax.legend(title='Nivel de Estudios', bbox_to_anchor=(1.05, 1), loc='upper left')
        ax.grid(axis='y', alpha=0.3)
        plt.tight_layout()
        plt.show()
    
    # ===================================================================
    # ANÁLISIS 5: Distribución por Género
    # ===================================================================
    print("\n" + "─" * 70)
    print("5. DISTRIBUCIÓN POR GÉNERO")
    print("─" * 70)
    
    columna_genero = obtener_columna(datos, '3.')
    datos[columna_genero] = datos[columna_genero].str.strip()
    distribucion_genero = datos[columna_genero].value_counts()
    
    for genero, cantidad in distribucion_genero.items():
        porcentaje = (cantidad / len(datos)) * 100
        print(f"{genero:<30} | {cantidad:3d} estudiantes ({porcentaje:.1f}%)")
    
    # Gráfico de pastel para distribución por género
    plt.figure(figsize=(8, 8))
    colors = ['#4472C4', '#A349A4']  # Azul para Hombre, Morado para Mujer
    plt.pie(distribucion_genero.values, labels=distribucion_genero.index, autopct='%1.1f%%', 
            colors=colors[:len(distribucion_genero)], startangle=90)
    plt.title('Distribución por género', fontsize=14, fontweight='bold')
    plt.axis('equal')
    plt.tight_layout()
    plt.show()
    
    # ===================================================================
    # RESUMEN ESTADÍSTICO - DEMOGRAFÍA
    # ===================================================================
    print("\n" + "=" * 70)
    print("RESUMEN ESTADÍSTICO - DEMOGRAFÍA")
    print("=" * 70)
    print(f"Total de registros analizados: {len(datos)}")
    
    # Mostrar filtros aplicados
    filtros_aplicados = []
    
    # Filtro por mes
    if 'filtro_mes' in locals() and filtro_mes != 'Todos los meses':
        filtros_aplicados.append(f"Mes = '{filtro_mes}'")
    
    # Filtro por grado
    if 'filtro_grado' in locals() and filtro_grado != 'Todos los grados':
        filtros_aplicados.append(f"Grado = '{filtro_grado}'")
    
    # Filtro por institución
    if filtro_institucion != 'all' and filtro_institucion != 'Todas las instituciones':
        filtros_aplicados.append(f"Institución = '{filtro_institucion}'")
    
    if filtros_aplicados:
        print("Filtros aplicados:")
        for filtro in filtros_aplicados:
            print(f"  - {filtro}")
    else:
        print("Filtros aplicados: Ninguno (mostrando todos los datos)")

    print(f"Edad mínima: {datos[columna_edad].min()} años")
    print(f"Edad máxima: {datos[columna_edad].max()} años")
    print(f"Total de distritos únicos: {datos[columna_distrito].nunique()}")
    print("=" * 70)

if __name__ == "__main__":
    analisis_demografia_localizacion()