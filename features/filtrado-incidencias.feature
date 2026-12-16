# language: es
Característica: Filtrado de incidencias urbanas en Ocaña Conecta
  Como ciudadano o técnico municipal
  Quiero filtrar las incidencias por categoría y estado
  Para localizar reportes concretos rápidamente o saber si no existen coincidencias

  Escenario: Filtrar incidencias por categoría existente
    Dado que existen incidencias cargadas en el listado
    Cuando el usuario selecciona la categoría "Alumbrado público" y el estado "Todos"
    Entonces el listado muestra únicamente las incidencias de "Alumbrado público"

  Escenario: Filtrar con una combinación sin coincidencias
    Dado que existen incidencias cargadas en el listado
    Cuando el usuario selecciona la categoría "Parques y jardines" y el estado "Resuelta"
    Entonces el listado muestra el aviso "No hay incidencias que coincidan con el filtro seleccionado."

  Escenario: Restablecer el filtro al valor por defecto
    Dado que el usuario tiene aplicado un filtro sin coincidencias
    Cuando el usuario selecciona "Todas" en categoría y "Todos" en estado
    Entonces se vuelven a mostrar todas las incidencias cargadas
