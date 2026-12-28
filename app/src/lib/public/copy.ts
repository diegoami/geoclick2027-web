import type { Language } from '$lib/i18n/languages';

export type MapFamily = 'capitals' | 'countries' | 'points' | 'areas' | 'rivers';

export interface PublicCopy {
	referenceTitle: string;
	catalogue: string;
	catalogueTitle: string;
	activities: string;
	openApp: string;
	playGame: string;
	languages: string;
	related: string;
	places: string;
	facts: string;
	mapView: string;
	enlargeMap: string;
	restoreMap: string;
	moveFacts: string;
	dockFacts: string;
	smallerFacts: string;
	largerFacts: string;
	findMap: string;
	noResults: string;
	loading: string;
	loadError: string;
	notFound: string;
	count: (count: string) => string;
	title: (map: string) => string;
	description: (map: string, count: string, family: MapFamily) => string;
}

export const publicCopy: Record<Language, PublicCopy> = {
	en: {
		referenceTitle: 'Learn Asia Capitals',
		catalogue: 'Map catalogue',
		catalogueTitle: 'Geography map quizzes',
		activities: 'Map activities',
		openApp: 'Open in the app',
		playGame: 'Play Geoclick',
		languages: 'Languages',
		related: 'Related maps',
		places: 'Places on the map',
		facts: 'Did you know?',
		mapView: 'Map view',
		enlargeMap: 'Enlarge map',
		restoreMap: 'Restore map',
		moveFacts: 'Move the facts panel. Drag or use the arrow keys.',
		dockFacts: 'Dock facts below the map',
		smallerFacts: 'Smaller fact text',
		largerFacts: 'Larger fact text',
		findMap: 'Find a map',
		noResults: 'No maps match your search.',
		loading: 'Loading the map…',
		loadError: 'The activity could not be loaded. Reload the page to try again.',
		notFound: 'Map not found',
		count: (count) => `Places to learn: ${count}`,
		title: (map) => `${map} map quiz | Geoclick`,
		description: (map, count, family) =>
			({
				capitals: `Play the ${map} quiz to match capital cities to their locations. Explore the city and country list below. Capitals to learn: ${count}.`,
				countries: `Learn where countries lie and recognise their outlines in the ${map} quiz. Countries to learn: ${count}.`,
				points: `Learn to locate towns or cities on the map with the ${map} quiz. Places to learn: ${count}.`,
				areas: `Practise finding and recognising geographic areas in the ${map} quiz. Areas to learn: ${count}.`,
				rivers: `Follow rivers across the landscape and learn to recognise their courses in the ${map} quiz. Rivers to learn: ${count}.`
			})[family]
	},
	de: {
		referenceTitle: 'Hauptstädte Asiens lernen',
		catalogue: 'Kartenübersicht',
		catalogueTitle: 'Geografie-Quiz auf der Karte',
		activities: 'Aktivitäten zur Karte',
		openApp: 'In der App öffnen',
		playGame: 'Geoclick spielen',
		languages: 'Sprachen',
		related: 'Ähnliche Karten',
		places: 'Orte auf der Karte',
		facts: 'Schon gewusst?',
		mapView: 'Kartenansicht',
		enlargeMap: 'Karte vergrößern',
		restoreMap: 'Karte verkleinern',
		moveFacts: 'Infokasten verschieben. Ziehen oder Pfeiltasten verwenden.',
		dockFacts: 'Infokasten unter der Karte andocken',
		smallerFacts: 'Kleinere Schrift für Fakten',
		largerFacts: 'Größere Schrift für Fakten',
		findMap: 'Karte suchen',
		noResults: 'Deine Suche hat keine Karten gefunden.',
		loading: 'Karte wird geladen …',
		loadError: 'Die Aktivität konnte nicht geladen werden. Lade die Seite erneut.',
		notFound: 'Karte nicht gefunden',
		count: (count) => `Lernziele auf dieser Karte: ${count}`,
		title: (map) => `${map} · Kartenquiz | Geoclick`,
		description: (map, count, family) =>
			({
				capitals: `Finde die Hauptstädte im Quiz „${map}“ auf der Karte. In der Liste unten siehst du die zugehörigen Länder. Anzahl der Hauptstädte: ${count}.`,
				countries: `Lerne im Quiz „${map}“, wo die Länder liegen und wie ihre Umrisse aussehen. Anzahl der Länder: ${count}.`,
				points: `Übe im Quiz „${map}“, Städte und Ortschaften auf der Karte zu finden. Anzahl der Orte: ${count}.`,
				areas: `Erkenne im Quiz „${map}“ die Gebiete an ihrer Lage und ihren Umrissen. Anzahl der Gebiete: ${count}.`,
				rivers: `Verfolge im Quiz „${map}“ die Flussläufe und finde sie auf der Karte wieder. Anzahl der Flüsse: ${count}.`
			})[family]
	},
	it: {
		referenceTitle: 'Impara le capitali dell’Asia',
		catalogue: 'Catalogo delle mappe',
		catalogueTitle: 'Quiz di geografia con mappe',
		activities: 'Attività della mappa',
		openApp: 'Apri nell’app',
		playGame: 'Gioca a Geoclick',
		languages: 'Lingue',
		related: 'Mappe correlate',
		places: 'Luoghi sulla mappa',
		facts: 'Lo sapevi?',
		mapView: 'Vista della mappa',
		enlargeMap: 'Ingrandisci la mappa',
		restoreMap: 'Ripristina la mappa',
		moveFacts: 'Sposta il riquadro delle curiosità. Trascinalo o usa le frecce.',
		dockFacts: 'Aggancia le curiosità sotto la mappa',
		smallerFacts: 'Testo delle curiosità più piccolo',
		largerFacts: 'Testo delle curiosità più grande',
		findMap: 'Cerca una mappa',
		noResults: 'Nessuna mappa corrisponde alla ricerca.',
		loading: 'Caricamento della mappa…',
		loadError: 'Non è stato possibile caricare l’attività. Ricarica la pagina per riprovare.',
		notFound: 'Mappa non trovata',
		count: (count) => `Luoghi da imparare: ${count}`,
		title: (map) => `${map} · Quiz con mappa | Geoclick`,
		description: (map, count, family) =>
			({
				capitals: `Individua le capitali sulla mappa con il quiz «${map}». Nell’elenco qui sotto trovi le città e i rispettivi paesi. Capitali da imparare: ${count}.`,
				countries: `Impara a riconoscere i contorni e a individuare i paesi nel quiz «${map}». Paesi da imparare: ${count}.`,
				points: `Esercitati a individuare città e centri abitati nel quiz «${map}». Luoghi da imparare: ${count}.`,
				areas: `Impara a individuare le aree geografiche per posizione e contorno nel quiz «${map}». Aree da imparare: ${count}.`,
				rivers: `Segui i fiumi sulla mappa e impara a riconoscerne il corso con il quiz «${map}». Fiumi da imparare: ${count}.`
			})[family]
	},
	es: {
		referenceTitle: 'Aprende las capitales de Asia',
		catalogue: 'Catálogo de mapas',
		catalogueTitle: 'Juegos de geografía con mapas',
		activities: 'Actividades del mapa',
		openApp: 'Abrir en la aplicación',
		playGame: 'Jugar a Geoclick',
		languages: 'Idiomas',
		related: 'Mapas relacionados',
		places: 'Lugares del mapa',
		facts: '¿Sabías que…?',
		mapView: 'Vista del mapa',
		enlargeMap: 'Ampliar el mapa',
		restoreMap: 'Restaurar el mapa',
		moveFacts: 'Mueve el panel de datos. Arrástralo o usa las flechas.',
		dockFacts: 'Acoplar los datos debajo del mapa',
		smallerFacts: 'Reducir el texto de los datos',
		largerFacts: 'Aumentar el texto de los datos',
		findMap: 'Buscar un mapa',
		noResults: 'No hay mapas que coincidan con tu búsqueda.',
		loading: 'Cargando el mapa…',
		loadError: 'No se pudo cargar la actividad. Recarga la página para volver a intentarlo.',
		notFound: 'No se encontró el mapa',
		count: (count) => `Lugares que puedes aprender: ${count}`,
		title: (map) => `${map} · Juego con mapa | Geoclick`,
		description: (map, count, family) =>
			({
				capitals: `Ubica las capitales en el juego «${map}». En la lista de abajo puedes consultar a qué país pertenece cada capital. Capitales para aprender: ${count}.`,
				countries: `Aprende a reconocer el contorno y la ubicación de cada país en el juego «${map}». Países para aprender: ${count}.`,
				points: `Practica cómo ubicar ciudades y localidades en el juego «${map}». Lugares para aprender: ${count}.`,
				areas: `Aprende a identificar zonas por su ubicación y su contorno en el juego «${map}». Zonas para aprender: ${count}.`,
				rivers: `Sigue el recorrido de los ríos para aprender a reconocerlos en el juego «${map}». Ríos para aprender: ${count}.`
			})[family]
	},
	fr: {
		referenceTitle: 'Apprendre les capitales de l’Asie',
		catalogue: 'Catalogue des cartes',
		catalogueTitle: 'Quiz de géographie sur des cartes',
		activities: 'Activités de la carte',
		openApp: 'Ouvrir dans l’application',
		playGame: 'Jouer à Geoclick',
		languages: 'Langues',
		related: 'Cartes associées',
		places: 'Lieux sur la carte',
		facts: 'Le saviez-vous ?',
		mapView: 'Vue de la carte',
		enlargeMap: 'Agrandir la carte',
		restoreMap: 'Rétablir la taille de la carte',
		moveFacts: 'Déplacez le panneau des anecdotes. Faites-le glisser ou utilisez les flèches.',
		dockFacts: 'Ancrer les anecdotes sous la carte',
		smallerFacts: 'Réduire le texte des anecdotes',
		largerFacts: 'Agrandir le texte des anecdotes',
		findMap: 'Chercher une carte',
		noResults: 'Aucune carte ne correspond à votre recherche.',
		loading: 'Chargement de la carte…',
		loadError: 'Impossible de charger l’activité. Rechargez la page pour réessayer.',
		notFound: 'Carte introuvable',
		count: (count) => `Lieux à apprendre : ${count}`,
		title: (map) => `${map} · Quiz sur carte | Geoclick`,
		description: (map, count, family) =>
			({
				capitals: `Situez les capitales dans le quiz « ${map} ». Retrouvez chaque capitale et son pays dans la liste ci-dessous. Capitales à apprendre : ${count}.`,
				countries: `Apprenez à situer les pays et à reconnaître leurs contours dans le quiz « ${map} ». Pays à apprendre : ${count}.`,
				points: `Entraînez-vous à situer les villes et localités dans le quiz « ${map} ». Lieux à apprendre : ${count}.`,
				areas: `Apprenez à reconnaître les zones géographiques par leur position et leurs contours dans le quiz « ${map} ». Zones à apprendre : ${count}.`,
				rivers: `Suivez les cours d’eau sur la carte et apprenez à reconnaître leur tracé dans le quiz « ${map} ». Cours d’eau à apprendre : ${count}.`
			})[family]
	},
	pt: {
		referenceTitle: 'Aprenda as capitais da Ásia',
		catalogue: 'Catálogo de mapas',
		catalogueTitle: 'Quizzes de geografia com mapas',
		activities: 'Atividades do mapa',
		openApp: 'Abrir no aplicativo',
		playGame: 'Jogar Geoclick',
		languages: 'Idiomas',
		related: 'Mapas relacionados',
		places: 'Lugares no mapa',
		facts: 'Você sabia?',
		mapView: 'Visualização do mapa',
		enlargeMap: 'Ampliar o mapa',
		restoreMap: 'Restaurar o mapa',
		moveFacts: 'Mova o painel de curiosidades. Arraste ou use as setas.',
		dockFacts: 'Encaixar as curiosidades abaixo do mapa',
		smallerFacts: 'Diminuir o texto das curiosidades',
		largerFacts: 'Aumentar o texto das curiosidades',
		findMap: 'Buscar um mapa',
		noResults: 'Nenhum mapa corresponde à sua busca.',
		loading: 'Carregando o mapa…',
		loadError: 'Não foi possível carregar a atividade. Recarregue a página para tentar de novo.',
		notFound: 'Mapa não encontrado',
		count: (count) => `Lugares para aprender: ${count}`,
		title: (map) => `${map} · Quiz com mapa | Geoclick`,
		description: (map, count, family) =>
			({
				capitals: `Localize as capitais no quiz «${map}». Confira na lista abaixo as capitais e os respectivos países. Capitais para aprender: ${count}.`,
				countries: `Aprenda a localizar os países e a reconhecer seus contornos no quiz «${map}». Países para aprender: ${count}.`,
				points: `Pratique a localização de cidades e localidades no quiz «${map}». Lugares para aprender: ${count}.`,
				areas: `Aprenda a identificar áreas geográficas pela localização e pelo contorno no quiz «${map}». Áreas para aprender: ${count}.`,
				rivers: `Acompanhe os rios no mapa e aprenda a reconhecer seus cursos no quiz «${map}». Rios para aprender: ${count}.`
			})[family]
	},
	pl: {
		referenceTitle: 'Poznaj stolice Azji',
		catalogue: 'Katalog map',
		catalogueTitle: 'Quizy geograficzne z mapami',
		activities: 'Tryby na mapie',
		openApp: 'Otwórz w aplikacji',
		playGame: 'Zagraj w Geoclick',
		languages: 'Języki',
		related: 'Powiązane mapy',
		places: 'Miejsca na mapie',
		facts: 'Czy wiesz, że…?',
		mapView: 'Widok mapy',
		enlargeMap: 'Powiększ mapę',
		restoreMap: 'Przywróć rozmiar mapy',
		moveFacts: 'Przesuń panel ciekawostek. Przeciągnij go lub użyj strzałek.',
		dockFacts: 'Zadokuj ciekawostki pod mapą',
		smallerFacts: 'Zmniejsz tekst ciekawostek',
		largerFacts: 'Powiększ tekst ciekawostek',
		findMap: 'Szukaj mapy',
		noResults: 'Nie znaleziono map pasujących do wyszukiwania.',
		loading: 'Wczytywanie mapy…',
		loadError: 'Nie udało się wczytać trybu gry. Odśwież stronę, aby spróbować ponownie.',
		notFound: 'Nie znaleziono mapy',
		count: (count) => `Liczba miejsc do nauki: ${count}`,
		title: (map) => `${map} · Quiz na mapie | Geoclick`,
		description: (map, count, family) =>
			({
				capitals: `Odszukaj stolice na mapie w quizie „${map}”. Poniższa lista pokazuje, do którego kraju należy każda stolica. Liczba stolic: ${count}.`,
				countries: `Naucz się rozpoznawać położenie i kształt krajów w quizie „${map}”. Liczba krajów: ${count}.`,
				points: `Poćwicz odnajdywanie miast i miejscowości na mapie w quizie „${map}”. Liczba miejsc: ${count}.`,
				areas: `Naucz się rozpoznawać obszary na podstawie ich położenia i kształtu w quizie „${map}”. Liczba obszarów: ${count}.`,
				rivers: `Prześledź rzeki na mapie i naucz się rozpoznawać ich bieg w quizie „${map}”. Liczba rzek: ${count}.`
			})[family]
	},
	uk: {
		referenceTitle: 'Вивчайте столиці Азії',
		catalogue: 'Каталог карт',
		catalogueTitle: 'Географічні вікторини на карті',
		activities: 'Режими карти',
		openApp: 'Відкрити в застосунку',
		playGame: 'Грати в Geoclick',
		languages: 'Мови',
		related: 'Пов’язані карти',
		places: 'Місця на карті',
		facts: 'Цікаві факти',
		mapView: 'Вигляд карти',
		enlargeMap: 'Збільшити карту',
		restoreMap: 'Відновити розмір карти',
		moveFacts: 'Перемістіть панель фактів мишею або клавішами зі стрілками.',
		dockFacts: 'Закріпити факти під картою',
		smallerFacts: 'Зменшити текст фактів',
		largerFacts: 'Збільшити текст фактів',
		findMap: 'Знайти карту',
		noResults: 'Немає карт за цим запитом.',
		loading: 'Завантаження карти…',
		loadError: 'Не вдалося завантажити режим. Оновіть сторінку, щоб спробувати ще раз.',
		notFound: 'Карту не знайдено',
		count: (count) => `Місць для вивчення: ${count}`,
		title: (map) => `${map} · Вікторина на карті | Geoclick`,
		description: (map, count, family) =>
			({
				capitals: `Знайдіть столиці на карті у вікторині «${map}». У списку нижче наведено столиці та відповідні країни. Кількість столиць: ${count}.`,
				countries: `Вивчайте розташування й обриси країн у вікторині «${map}». Кількість країн: ${count}.`,
				points: `Тренуйтеся знаходити міста й населені пункти у вікторині «${map}». Кількість місць: ${count}.`,
				areas: `Вчіться розпізнавати географічні території за їхнім розташуванням і формою у вікторині «${map}». Кількість територій: ${count}.`,
				rivers: `Простежте течію річок і навчіться розпізнавати їх на карті у вікторині «${map}». Кількість річок: ${count}.`
			})[family]
	}
};
