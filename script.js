//Load color theme\
let themeIsLight = JSON.parse(localStorage.getItem("ThemeIsLight"));
if (themeIsLight) document.querySelector(".theme-input").checked = "true";
document.documentElement.setAttribute("theme", themeIsLight ? "light" : "dark");
console.log(themeIsLight);
const descText = document.getElementById("descriptionText");
descText.classList.add("show");
let bearContainer = document.getElementById("bearContainer");
bearContainer.classList.add("show");

//----------------------------------------TIPS PANEL------------------------------------------------------

document.querySelectorAll(".tip-option").forEach(element => {
	//tip-option  ---  Selection buttons
	element.addEventListener("click", () => {
		OpenElementsList();
	});
});

const optionsContainer = document.getElementById("optionsContainer"); //the container of the buttons
const elementsContainer = document.getElementById("tips-elementsContainer"); //the container of a catagory window

//Open the list of a catagory
function OpenElementsList() {
	optionsContainer.classList.add("options-scrollLeft");
	setTimeout(() => {
		optionsContainer.classList.remove("options-scrollLeft");
		optionsContainer.style.display = "none";
		elementsContainer.style.display = "flex";
		elementsContainer.classList.add("options-scrollRight");
		setTimeout(() => {
			elementsContainer.classList.remove("options-scrollRight");
		}, 700);
	}, 800);
}

document.getElementById("btn-returnToOption").addEventListener("click", () => {
	OpenOptionsList();
});

//Open the list of elements
function OpenOptionsList() {
	elementsContainer.classList.add("options-scrollLeft");
	setTimeout(() => {
		document.getElementById("elementsList").innerHTML = "";
		document.getElementById("categoryName").innerHTML = "";
		descText.classList.remove("show");
		setTimeout(() => {
			descText.innerText = "";
			descText.classList.add("show");
			bearContainer.classList.add("show");
		}, 250);

		elementsContainer.classList.remove("options-scrollLeft");
		elementsContainer.style.display = "none";
		optionsContainer.style.display = "block";
		optionsContainer.classList.add("options-scrollRight");
		setTimeout(() => {
			optionsContainer.classList.remove("options-scrollRight");
		}, 700);
	}, 800);
}

//--------------------------------------------------THEME CHANGING------------------------------------------

document.querySelector(".theme-input").addEventListener("click", () => {
	ChangeColorTheme();
});

function ChangeColorTheme() {
	// console.log("ofkoef");
	themeIsLight = !themeIsLight;
	localStorage.setItem("ThemeIsLight", JSON.stringify(themeIsLight));
	document.documentElement.setAttribute(
		"theme",
		themeIsLight ? "light" : "dark",
	);
}

//------------------------------------------  DATABASE -----------------------------------------
let data;
async function GetDataBase() {
	const dbURL =
		"https://fingercode-5ebe3-default-rtdb.europe-west1.firebasedatabase.app/";

	const response = await fetch(`${dbURL}/post.json`, {
		method: "GET",
	});

	// Превращаем ответ в понятный JS-объект
	data = await response.json();
}
GetDataBase();

//Create a list of category's elements
function LoadCategoryElements(categoryName) {
	let elementsList = "";

	// Получаем объект выбранной категории (например, Python)
	const categoryData = data[categoryName];

	// Проходим циклом по всем ключам (id1, id2 и т.д.) внутри категории
	for (let key in categoryData) {
		const post = categoryData[key];

		elementsList += `
            <button class="elementButton" onclick="LoadDescription(this, '${categoryName}', '${key}')">${post.caption}</button>
        `;
	}

	document.getElementById("elementsList").innerHTML = elementsList;
	document.getElementById("categoryName").innerHTML = categoryName;
}

//Load description from an element
function LoadDescription(btnElement, categoryName, elementId) {
	bearContainer.classList.remove("show");

	const allButtons = document.querySelectorAll(".elementButton");
	allButtons.forEach(btn => btn.classList.remove("active"));

	btnElement.classList.add("active");

	descText.classList.remove("show");

	setTimeout(() => {
		const dbDescText = data[categoryName][elementId].description;
		descText.innerText = dbDescText;

		// Добавляем класс анимации обратно
		descText.classList.add("show");
	}, 250);
}

// --------------------------------------------------- LIKE THE WEBSITE -----------------------------------------------------

const dbURL = "https://finishwb9-default-rtdb.firebaseio.com/";
const projectID = "SpitalnikovWebID";
const btn = document.querySelector(".like-button");

if (localStorage.getItem("voted" + projectID)) {
	btn.classList.add("active-vote");
}
btn.addEventListener("click", async () => {
	if (localStorage.getItem("voted" + projectID)) {
		return;
	}
	const response = await fetch(`${dbURL}/results/${projectID}/likes.json`);
	let currentLikes = (await response.json()) || 0;

	await fetch(`${dbURL}/results/${projectID}.json`, {
		method: "PATCH",
		body: JSON.stringify({
			likes: currentLikes + 1,
			name: "Спитальников Вячеслав",
		}),
	});

	localStorage.setItem("voted" + projectID, "true");
	btn.classList.add("active-vote");
	document.getElementById("count-heart").innerHTML = currentLikes + 1;
});

// ---------------------------------------------------- BEAR ---------------------------------------------------

document.addEventListener("mousemove", e => {
	const bear = document.querySelector(".bear");
	const pupils = document.querySelectorAll(".pupil");
	const leftEar = document.querySelector(".ear.left");
	const rightEar = document.querySelector(".ear.right");

	// Получаем центр всей головы медведя
	const bearRect = bear.getBoundingClientRect();
	const bearCenterX = bearRect.left + bearRect.width / 2;
	const bearCenterY = bearRect.top + bearRect.height / 2;

	// 1. ЛОГИКА ДЛЯ ЗРАЧКОВ (осталась прежней)
	pupils.forEach(pupil => {
		const eye = pupil.parentElement;
		const rect = eye.getBoundingClientRect();
		const eyeX = rect.left + rect.width / 2;
		const eyeY = rect.top + rect.height / 2;

		const angle = Math.atan2(e.clientY - eyeY, e.clientX - eyeX);
		const maxDistance = 6;
		const x = Math.cos(angle) * maxDistance;
		const y = Math.sin(angle) * maxDistance;

		pupil.style.transform = `translate(${x}px, ${y}px)`;
	});

	// 2. ЛОГИКА ДЛЯ НАКЛОНА УШЕЙ
	// Считаем угол от центра головы до курсора
	const angleToBear = Math.atan2(
		e.clientY - bearCenterY,
		e.clientX - bearCenterX,
	);

	// Максимальный угол наклона ушей в градусах (чтобы не выглядело неестественно)
	const maxEarRotate = 12;

	// Вычисляем наклон на основе угла (используем Cos для бокового наклона)
	const rotateAngle = Math.cos(angleToBear) * maxEarRotate;

	// Наклоняем левое и правое ухо
	leftEar.style.transform = `rotate(${rotateAngle}deg)`;
	rightEar.style.transform = `rotate(${rotateAngle}deg)`;
});

document.addEventListener("mousemove", e => {
	const bear = document.querySelector(".bear");
	const pupils = document.querySelectorAll(".pupil");
	const leftEar = document.querySelector(".ear.left");
	const rightEar = document.querySelector(".ear.right");
	const nose = document.querySelector(".nose");
	const mouth = document.querySelector(".mouth");

	// Получаем центр всей головы медведя
	const bearRect = bear.getBoundingClientRect();
	const bearCenterX = bearRect.left + bearRect.width / 2;
	const bearCenterY = bearRect.top + bearRect.height / 2;

	// 1. ДВИЖЕНИЕ ЗРАЧКОВ
	pupils.forEach(pupil => {
		const eye = pupil.parentElement;
		const rect = eye.getBoundingClientRect();
		const eyeX = rect.left + rect.width / 2;
		const eyeY = rect.top + rect.height / 2;

		const angle = Math.atan2(e.clientY - eyeY, e.clientX - eyeX);
		const maxDistance = 6;
		const x = Math.cos(angle) * maxDistance;
		const y = Math.sin(angle) * maxDistance;

		pupil.style.transform = `translate(${x}px, ${y}px)`;
	});

	// 2. НАКЛОН УШЕЙ
	const angleToBear = Math.atan2(
		e.clientY - bearCenterY,
		e.clientX - bearCenterX,
	);
	const maxEarRotate = 12;
	const rotateAngle = Math.cos(angleToBear) * maxEarRotate;

	leftEar.style.transform = `rotate(${rotateAngle}deg)`;
	rightEar.style.transform = `rotate(${rotateAngle}deg)`;

	// 3. ИНТЕРАКТИВНЫЙ РОТ (Новая логика)
	const noseRect = nose.getBoundingClientRect();
	const noseX = noseRect.left + noseRect.width / 2;
	const noseY = noseRect.top + noseRect.height / 2;

	// Вычисляем чистое расстояние от мыши до носа (в пикселях)
	const distanceToNose = Math.hypot(e.clientX - noseX, e.clientY - noseY);

	// Дистанция, на которой медведь начинает реагировать (в пикселях)
	const triggerDistance = 150;

	if (distanceToNose < triggerDistance) {
		// Вычисляем степень близости от 0 (на границе триггера) до 1 (прямо на носу)
		const proximity = (triggerDistance - distanceToNose) / triggerDistance;

		// Максимальная высота открытого рта в пикселях
		const maxMouthHeight = 16;
		const currentHeight = 4 + proximity * (maxMouthHeight - 4);

		// Меняем высоту и скругление, чтобы рот становился круглым при открытии
		mouth.style.height = `${currentHeight}px`;
		mouth.style.borderRadius = proximity > 0.5 ? "50%" : "10px";
	} else {
		// Если курсор далеко — возвращаем исходный закрытый вид
		mouth.style.height = "4px";
		mouth.style.borderRadius = "10px";
	}
});

// ------------------------------------------------------ FORM --------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
	// Находим все нужные элементы на странице
	const modal = document.getElementById("modal-formContainer");
	const closeBtn = modal.querySelector("button");
	const openButtons = document.querySelectorAll(".js-open-modal");

	// Функция для открытия модального окна
	const openModal = () => {
		modal.classList.add("is-open");
		document.body.style.overflow = "hidden"; // Запрещаем прокрутку страницы под модалкой
	};

	// Функция для закрытия модального окна
	const closeModal = () => {
		modal.classList.remove("is-open");
		document.body.style.overflow = ""; // Возвращаем прокрутку страницы
	};

	// Вешаем событие клика на все кнопки вызова модального окна
	openButtons.forEach(btn => {
		btn.addEventListener("click", openModal);
	});

	// Клик по крестику закрывает окно
	closeBtn.addEventListener("click", closeModal);

	// Клик по серому фону (вне формы) тоже закрывает окно
	modal.addEventListener("click", event => {
		if (event.target === modal) {
			closeModal();
		}
	});

	// Закрытие по нажатию клавиши Esc для удобства пользователей
	document.addEventListener("keydown", event => {
		if (event.key === "Escape" && modal.classList.contains("is-open")) {
			closeModal();
		}
	});
});
