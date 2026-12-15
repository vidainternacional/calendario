const equipos:Record<string,[string,string[]]>={
 'life street':['Entrega de alimentos',['Preparar alimentos','Empacar raciones','Organizar la ruta','Transportar al equipo','Distribuir alimentos']],
 servidores:['Servicio en la iglesia',['Barrer','Trapear','Recibir en la puerta','Acomodar a las personas','Mantener el orden']],
 fotografia:['Cobertura del encuentro',['Tomar fotografías','Seleccionar imágenes','Editar fotografías','Organizar la galería']],
 multimedia:['Transmisión del encuentro',['Operar cámara','Proyectar textos','Supervisar la transmisión','Preparar pantallas']],
 kids:['Encuentro infantil',['Registrar asistencia','Preparar materiales','Dirigir la enseñanza','Acompañar a los niños','Coordinar la salida']],
 danza:['Ensayo de danza',['Dirigir el ensayo','Organizar vestuario','Preparar el espacio','Coordinar entradas']],
 corros:['Encuentro de Corros',['Preparar el espacio','Coordinar el grupo','Organizar materiales']],
 l1fe:['Reunión de L1fe',['Dar la bienvenida','Dirigir la dinámica','Acompañar grupos']],
 'life pro':['Encuentro de Life Pro',['Preparar el encuentro','Coordinar actividades','Dar seguimiento']],
 zoe:['Reunión de Zoe',['Organizar la recepción','Dirigir la reunión','Acompañar visitantes']],
}
export function ejemplosEquipo(nombre=''){
 const clave=nombre.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const [actividad,funciones]=equipos[clave]??['Encuentro de '+nombre,['Coordinar el equipo','Preparar materiales','Dar la bienvenida']]
 return {actividad,funciones,musical:clave==='alabanza'}
}
