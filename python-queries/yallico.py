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

    Devuelve el DataFrame filtrado y muestra el número de registros.
    """
    if valor == 'Todas' or valor == 'all':
        print(f"\n✓ Mostrando datos para todas las opciones")
        return datos
    datos_filtrados = datos[datos[columna].astype(str).str.contains(str(valor), case=False, na=False)]
    print(f"\n✓ Filtrando por {nombre_filtro}: {valor}")
    print(f"  Registros seleccionados: {len(datos_filtrados)}")
    return datos_filtrados

def analisis_marketing_digital():
    """
    ANÁLISIS DE MARKETING Y CAPTACIÓN DIGITAL
    
    Este análisis muestra:
    - Qué redes sociales usan más los estudiantes
    - Cómo varían las preferencias según ubicación y edad
    - Recomendaciones para estrategias de marketing digital
    """
    print("=" * 70)
    print("ANÁLISIS YALLICO - Marketing y Captación Digital")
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
    filtro_institucion = 'Todas las instituciones'
    columna_institucion = obtener_columna(datos, '1.')
    if columna_institucion is not None:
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
    
    columna_distrito = obtener_columna(datos, '5.')
    
    # ===================================================================
    # ANÁLISIS 1: Redes Sociales Más Utilizadas
    # ===================================================================
    print("\n" + "─" * 70)
    print("1. REDES SOCIALES MÁS UTILIZADAS")
    print("─" * 70)
    
    columna_red_social = obtener_columna(datos, '12.')
    distribucion_redes = datos[columna_red_social].value_counts()
    
    for indice, (red, cantidad) in enumerate(distribucion_redes.items(), 1):
        porcentaje = (cantidad / len(datos)) * 100
        barra = '█' * int(porcentaje / 2)  # Barra visual
        print(f"{indice}. {red:<20} | {cantidad:3d} usuarios ({porcentaje:5.1f}%) {barra}")
    
    # Gráfico de barras de redes sociales
    plt.figure(figsize=(10, 6))
    plt.bar(distribucion_redes.index, distribucion_redes.values, color='#4472C4', edgecolor='black')
    plt.title('Redes Sociales Más Utilizadas', fontsize=14, fontweight='bold')
    plt.xlabel('Red Social')
    plt.ylabel('Número de Usuarios')
    plt.xticks(rotation=45, ha='right')
    plt.grid(axis='y', alpha=0.3)
    plt.tight_layout()
    plt.show()
    
    # ===================================================================
    # ANÁLISIS 2: Red Social vs Tipo de Institución
    # ===================================================================
    print("\n" + "─" * 70)
    print("2. RED SOCIAL VS TIPO DE INSTITUCIÓN")
    print("─" * 70)
    
    columna_tipo_inst = obtener_columna(datos, '7.')
    tabla_red_tipo = pd.crosstab(datos[columna_red_social], datos[columna_tipo_inst], margins=True)
    print(tabla_red_tipo)
    
    # ===================================================================
    # ANÁLISIS 3: Red Social por Distrito (Top 5)
    # ===================================================================
    print("\n" + "─" * 70)
    print("3. RED SOCIAL POR DISTRITO (Top 5 distritos)")
    print("─" * 70)
    
    # Obtener los 5 distritos con más estudiantes
    top_5_distritos = datos[columna_distrito].value_counts().head(5).index
    
    # Crear tabla cruzada solo con esos 5 distritos
    tabla_red_distrito = pd.crosstab(
        datos[datos[columna_distrito].isin(top_5_distritos)][columna_red_social],
        datos[datos[columna_distrito].isin(top_5_distritos)][columna_distrito]
    )
    print(tabla_red_distrito)
    
    # Gráfico de barras agrupadas para red social por distrito
    fig, ax = plt.subplots(figsize=(12, 6))
    tabla_red_distrito.plot(kind='bar', ax=ax, edgecolor='black', linewidth=0.5)
    ax.set_title('Red Social por Distrito (Top 5)', fontsize=14, fontweight='bold')
    ax.set_xlabel('Red Social')
    ax.set_ylabel('Número de Usuarios')
    ax.tick_params(axis='x', rotation=45)
    ax.legend(title='Distrito', bbox_to_anchor=(1.05, 1), loc='upper left')
    ax.grid(axis='y', alpha=0.3)
    plt.tight_layout()
    plt.show()
    
    # Gráfico de barras agrupadas para red social por distrito
    fig, ax = plt.subplots(figsize=(12, 6))
    tabla_red_distrito.plot(kind='bar', ax=ax, edgecolor='black', linewidth=0.5)
    ax.set_title('Red Social por Distrito (Top 5)', fontsize=14, fontweight='bold')
    ax.set_xlabel('Red Social')
    ax.set_ylabel('Número de Usuarios')
    ax.tick_params(axis='x', rotation=45)
    ax.legend(title='Distrito', bbox_to_anchor=(1.05, 1), loc='upper left')
    ax.grid(axis='y', alpha=0.3)
    plt.tight_layout()
    plt.show()
    
    # ===================================================================
    # ANÁLISIS 4: Factor Decisivo por Red Social
    # ===================================================================
    print("\n" + "─" * 70)
    print("4. FACTOR DECISIVO POR RED SOCIAL (Top 6 factores)")
    print("─" * 70)
    
    columna_factor = obtener_columna(datos, '9.')
    # Obtener los 6 factores más mencionados
    top_6_factores = datos[columna_factor].value_counts().head(6).index
    
    # Crear tabla cruzada solo con esos factores
    tabla_factor_red = pd.crosstab(
        datos[datos[columna_factor].isin(top_6_factores)][columna_factor],
        datos[datos[columna_factor].isin(top_6_factores)][columna_red_social]
    )
    print(tabla_factor_red)
    
    # ===================================================================
    # ANÁLISIS 5: Redes Sociales en Instituciones Públicas
    # ===================================================================
    print("\n" + "─" * 70)
    print("5. REDES SOCIALES - INSTITUCIONES PÚBLICAS")
    print("─" * 70)
    
    # Filtrar solo estudiantes que prefieren instituciones públicas
    datos_publicas = datos[datos[columna_tipo_inst] == 'Publica']
    redes_publicas = datos_publicas[columna_red_social].value_counts()
    
    for red, cantidad in redes_publicas.items():
        porcentaje = (cantidad / len(datos_publicas)) * 100
        print(f"{red:<20} | {cantidad:3d} ({porcentaje:5.1f}%)")
    
    # ===================================================================
    # ANÁLISIS 6: Redes Sociales en Instituciones Privadas
    # ===================================================================
    print("\n" + "─" * 70)
    print("6. REDES SOCIALES - INSTITUCIONES PRIVADAS")
    print("─" * 70)
    
    # Filtrar solo estudiantes que prefieren instituciones privadas
    datos_privadas = datos[datos[columna_tipo_inst] == 'Privada']
    redes_privadas = datos_privadas[columna_red_social].value_counts()
    
    for red, cantidad in redes_privadas.items():
        porcentaje = (cantidad / len(datos_privadas)) * 100
        print(f"{red:<20} | {cantidad:3d} ({porcentaje:5.1f}%)")
    
    # Gráfico comparativo público vs privado
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 6))
    
    # Gráfico público
    ax1.barh(redes_publicas.index, redes_publicas.values, color='#4472C4', edgecolor='black')
    ax1.set_title('Redes Sociales - Instituciones Públicas', fontsize=12, fontweight='bold')
    ax1.set_xlabel('Número de Usuarios')
    ax1.grid(axis='x', alpha=0.3)
    
    # Gráfico privado
    ax2.barh(redes_privadas.index, redes_privadas.values, color='#A349A4', edgecolor='black')
    ax2.set_title('Redes Sociales - Instituciones Privadas', fontsize=12, fontweight='bold')
    ax2.set_xlabel('Número de Usuarios')
    ax2.grid(axis='x', alpha=0.3)
    
    plt.tight_layout()
    plt.show()
    
    # Gráfico comparativo público vs privado
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 6))
    
    # Gráfico público
    ax1.barh(redes_publicas.index, redes_publicas.values, color='#4472C4', edgecolor='black')
    ax1.set_title('Redes Sociales - Instituciones Públicas', fontsize=12, fontweight='bold')
    ax1.set_xlabel('Número de Usuarios')
    ax1.grid(axis='x', alpha=0.3)
    
    # Gráfico privado
    ax2.barh(redes_privadas.index, redes_privadas.values, color='#A349A4', edgecolor='black')
    ax2.set_title('Redes Sociales - Instituciones Privadas', fontsize=12, fontweight='bold')
    ax2.set_xlabel('Número de Usuarios')
    ax2.grid(axis='x', alpha=0.3)
    
    plt.tight_layout()
    plt.show()
    
    # ===================================================================
    # ANÁLISIS 7: Red Social por Edad
    # ===================================================================
    print("\n" + "─" * 70)
    print("7. RED SOCIAL POR EDAD")
    print("─" * 70)
    
    columna_edad = obtener_columna(datos, '4.')
    tabla_red_edad = pd.crosstab(datos[columna_edad], datos[columna_red_social])
    print(tabla_red_edad)
    
    # Gráfico de líneas para red social por edad
    plt.figure(figsize=(12, 6))
    for columna in tabla_red_edad.columns:
        plt.plot(tabla_red_edad.index, tabla_red_edad[columna], marker='o', label=columna, linewidth=2)
    plt.title('Red Social por Edad', fontsize=14, fontweight='bold')
    plt.xlabel('Edad (años)')
    plt.ylabel('Número de Usuarios')
    plt.legend(title='Red Social', bbox_to_anchor=(1.05, 1), loc='upper left')
    plt.grid(True, alpha=0.3)
    plt.tight_layout()
    plt.show()
    
    # Gráfico de líneas para red social por edad
    plt.figure(figsize=(12, 6))
    for columna in tabla_red_edad.columns:
        plt.plot(tabla_red_edad.index, tabla_red_edad[columna], marker='o', label=columna, linewidth=2)
    plt.title('Red Social por Edad', fontsize=14, fontweight='bold')
    plt.xlabel('Edad (años)')
    plt.ylabel('Número de Usuarios')
    plt.legend(title='Red Social', bbox_to_anchor=(1.05, 1), loc='upper left')
    plt.grid(True, alpha=0.3)
    plt.tight_layout()
    plt.show()
    
    # ===================================================================
    # ANÁLISIS 8: Red Social por Nivel de Estudios
    # ===================================================================
    print("\n" + "─" * 70)
    print("8. RED SOCIAL POR NIVEL DE ESTUDIOS")
    print("─" * 70)
    
    columna_nivel = obtener_columna(datos, '6.')
    tabla_red_nivel = pd.crosstab(datos[columna_red_social], datos[columna_nivel])
    print(tabla_red_nivel)
    
    # ===================================================================
    # RESUMEN ESTADÍSTICO - MARKETING DIGITAL
    # ===================================================================
    print("\n" + "=" * 70)
    print("RESUMEN ESTADÍSTICO - MARKETING DIGITAL")
    print("=" * 70)
    print(f"Total de registros analizados: {len(datos)}")
    
    # Mostrar filtros aplicados
    filtros_aplicados = []
    
    # Filtro por mes
    if filtro_mes != 'Todos los meses':
        filtros_aplicados.append(f"Mes = '{filtro_mes}'")
    
    # Filtro por grado
    if filtro_grado != 'Todos los grados':
        filtros_aplicados.append(f"Grado = '{filtro_grado}'")
    
    # Filtro por institución
    if filtro_institucion != 'Todas las instituciones':
        filtros_aplicados.append(f"Institución = '{filtro_institucion}'")
    
    if filtros_aplicados:
        print("Filtros aplicados:")
        for filtro in filtros_aplicados:
            print(f"  - {filtro}")
    else:
        print("Filtros aplicados: Ninguno (mostrando todos los datos)")
    
    print(f"\nRed social más popular: {distribucion_redes.index[0]} ({distribucion_redes.iloc[0]} usuarios)")
    print(f"Total de redes sociales identificadas: {datos[columna_red_social].nunique()}")
    
    print(f"\nDistribución por tipo de institución:")
    print(f"  - Pública: {len(datos_publicas)} ({len(datos_publicas)/len(datos)*100:.1f}%)")
    print(f"  - Privada: {len(datos_privadas)} ({len(datos_privadas)/len(datos)*100:.1f}%)")
    
    print("\n📱 RECOMENDACIONES DE MARKETING:")
    print(f"  1. Enfocar campañas en {distribucion_redes.index[0]} (mayor alcance)")
    print(f"  2. Segmentar por edad: {datos[columna_edad].mode()[0]} años es la edad más común")
    print(f"  3. Considerar diferencias entre público/privado en estrategia")
    print("=" * 70)

if __name__ == "__main__":
    analisis_marketing_digital()
