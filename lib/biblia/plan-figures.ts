import {mysteryFigures} from './mystery-book-episodes'

export const planFigures=[...mysteryFigures,...[
 'La lámpara encendida','La barca en el mar','La puerta abierta','La vid y los frutos','El trigo maduro','La fuente de agua viva',
 'El pan de cada día','La corona de vida','El buen pastor','La casa sobre la roca','El camino al amanecer','La tumba vacía',
 'La estrella de Belén','El ancla de esperanza','Las tablas de la ley','La vasija del alfarero','Los dos peces','La semilla que crece'
].map(alt=>({alt}))]
