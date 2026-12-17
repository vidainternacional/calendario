# Ministerios · revisión del 17 de diciembre de 2026

La entrega pública 570ed97 preservó Solicitudes. La variante 3d1ef91 restringía esa ruta a gestores. Esta propuesta conserva el diseño y los permisos vigentes. La sede visible es una preferencia de navegación. La pertenencia se comprueba con el ID del equipo y del usuario.

| Perfil | Comportamiento observado en código | Propuesta de acceso y avisos |
|---|---|---|
| Servidor | En su equipo ve Avisos, Miembros y Solicitudes. Puede crear, sin aprobar. Hay una excepción delegada para paleta en Alabanza. | Mantener Solicitudes y las delegaciones aprobadas. Muro interno, avisos destinados al equipo, turnos propios y resolución de su petición. |
| Líder | Personaliza su equipo, gestiona ingresos, publica avisos y aprueba solicitudes propias del equipo. Programación específica en Alabanza. | Programar, asignar servidores autorizados y recibir pendientes de gestión únicamente en el equipo que lidera. |
| Pastor local | El acceso al módulo depende de membresía o vida_ministerios_accesibles. Ajustes de equipo admite rol pastor. Aprobar requiere liderazgo o administración. | Confirmar sedes, equipos, operaciones y avisos de gestión asignados. Mantener reglas hasta decisión. |
| Pastor general | Ajustes de equipo usa la misma regla para pastor. El indicador es_pastor_general por sí solo no concede aprobación en Solicitudes. | Definir si puede consultar o gestionar entre sedes y qué avisos recibe. |
| Administrador | Puede entrar, ajustar equipo y resolver solicitudes incluso sin membresía. El enlace de Solicitudes en portada requiere membresía. | Mantener facultades actuales. Definir moderación excepcional y avisos de escalamiento. |

La resolución mediante aprobarSolicitud y rechazarSolicitud notifica al solicitante. La acción actualizarEstadoSolicitud no incluye ese envío. Falta verificar qué flujos usan cada variante. Antes de habilitar turnos hay que revisar la autorización dentro de cada acción. La página de ajustes consulta con cliente administrativo antes de comprobar el rol y no discrimina sede por sí sola. No se demostró exposición real.

## Muro propuesto

La portada ya consulta las cinco publicaciones más recientes por ministerio_id. Reutilizar presentación e identidad del autor. Separar publicaciones internas de avisos generales para que ninguna consulta global replique contenido interno. Solo reutilizar la tabla publicaciones tras comprobar políticas de lectura, escritura, adjuntos y distribución. Si no existe aislamiento suficiente, usar tablas internas independientes.

Los miembros activos podrán publicar, comentar, reaccionar y compartir dentro del mismo equipo. Resolver enlaces en servidor comprobando pertenencia vigente al equipo original. Impedir que un cliente elija otro destino. El líder local podrá ocultar contenido de su grupo con motivo registrado. Propuesta pendiente de aprobación para conservar publicaciones al salir, retirar inmediatamente acceso y avisos, limpiar caché y cancelar suscripciones. Validar la membresía antes de distribuir cada aviso. Anuncios generales e invitaciones con audiencia explícita pueden incluir Santa Ana y Chalchuapa. Excluir listas, turnos y publicaciones privadas.

No se implementaron migraciones ni permisos. Para una futura ampliación, crear estructuras aditivas con acceso restringido por defecto, verificar aislamiento y activar por equipo. Para revertir, desactivar interfaz, rutas y entregas, revocar permisos nuevos y conservar registros restringidos sin borrar contenido.

## Evidencia

Ejecutar node --test tests/regression/ministerios-accesos-sedes.test.mjs. Los 20 casos ejecutan componentes y acción de aprobación con datos sintéticos. Se simula el resultado de la función de acceso pastoral para una sede por cuenta. No establece las asignaciones reales. Se comprueba el acceso del layout, enlaces, controles de aprobación, ajustes y destinatario de la resolución. Quedan pendientes sesiones HTTP reales, políticas de base de datos, pruebas visuales y canales push. No se enviaron avisos.
