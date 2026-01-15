const apiKey = "5318fe2c849b24d36ea4913e140cc3e9";
const searchBtn = document.getElementById("search-btn");
const searchInput = document.getElementById("search-input");
const locateBtn = document.getElementById("locate-btn");
const errorBox = document.getElementById("error-message");

// Mapping Icon 3D đẹp hơn
const iconMap = {
    "Clouds": "https://cdn-icons-png.flaticon.com/512/3222/3222801.png",
    "Rain": "https://cdn-icons-png.flaticon.com/512/3222/3222787.png",
    "Clear": "https://cdn-icons-png.flaticon.com/512/3222/3222800.png",
    "Drizzle": "https://cdn-icons-png.flaticon.com/512/3222/3222791.png",
    "Mist": "https://cdn-icons-png.flaticon.com/512/4005/4005901.png",
    "Snow": "https://cdn-icons-png.flaticon.com/512/2315/2315309.png",
    "Thunderstorm": "https://cdn-icons-png.flaticon.com/512/3222/3222794.png"
};

// Hàm đổi màu nền theo thời tiết
function changeBackground(weather) {
    const gradient = document.querySelector('.weather-gradient');
    if (weather === 'Clear') {
        gradient.style.background = 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)'; // Cam Nắng
    } else if (weather === 'Clouds') {
        gradient.style.background = 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)'; // Tím Mây
    } else if (weather === 'Rain' || weather === 'Drizzle' || weather === 'Thunderstorm') {
        gradient.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'; // Xanh Mưa
    } else {
        gradient.style.background = 'linear-gradient(135deg, #72EDF2 10%, #5151E5 100%)'; // Mặc định
    }
}

async function getWeather(city) {
    try {
        // Lấy thời tiết hiện tại
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&lang=vi&appid=${apiKey}`);
        if (!res.ok) throw new Error("City not found");
        const data = await res.json();

        // Ẩn lỗi nếu có
        errorBox.style.display = "none";

        // Cập nhật DOM cột trái
        document.getElementById("location").innerText = `${data.name}, ${data.sys.country}`;
        document.getElementById("weather-temp").innerText = Math.round(data.main.temp) + "°C";
        document.getElementById("weather-desc").innerText = data.weather[0].description;
        
        // Cập nhật Icon xịn & Màu nền
        const weatherMain = data.weather[0].main;
        document.getElementById("weather-icon").src = iconMap[weatherMain] || iconMap["Clouds"];
        changeBackground(weatherMain);

        // Cập nhật ngày
        const now = new Date();
        const options = { weekday: 'long' };
        document.getElementById("date-dayname").innerText = new Intl.DateTimeFormat('en-US', options).format(now);
        document.getElementById("date-full").innerText = now.toLocaleDateString('vi-VN');

        // Cập nhật DOM cột phải (Chi tiết)
        document.getElementById("humidity").innerText = data.main.humidity + " %";
        document.getElementById("wind").innerText = data.wind.speed + " km/h";
        document.getElementById("visibility").innerText = (data.visibility / 1000) + " km";
        document.getElementById("pressure").innerText = data.main.pressure + " hPa";

        // Gọi hàm lấy dự báo
        getForecast(city);

    } catch (error) {
        errorBox.style.display = "block";
        errorBox.innerText = "⚠️ Không tìm thấy thành phố!";
    }
}

async function getForecast(city) {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&lang=vi&appid=${apiKey}`);
    const data = await res.json();
    
    // Lọc lấy dữ liệu 12:00 trưa mỗi ngày
    const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00")).slice(0, 4); // Lấy 4 ngày tới
    
    const weekList = document.getElementById("week-list");
    weekList.innerHTML = ""; // Xóa cũ

    dailyData.forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date); // Mon, Tue...
        const iconSrc = iconMap[day.weather[0].main] || iconMap["Clouds"];

        weekList.innerHTML += `
            <li>
                <img src="${iconSrc}" alt="icon">
                <span class="day-name">${dayName}</span>
                <span class="day-temp">${Math.round(day.main.temp)}°C</span>
            </li>
        `;
    });
}

// Event Listeners
searchBtn.addEventListener("click", () => {
    if(searchInput.value) getWeather(searchInput.value);
});
searchInput.addEventListener("keypress", (e) => {
    if(e.key === "Enter" && searchInput.value) getWeather(searchInput.value);
});
locateBtn.addEventListener("click", () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(pos => {
            fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&appid=${apiKey}`)
                .then(res => res.json())
                .then(data => getWeather(data.name));
        });
    } else {
        alert("Trình duyệt không hỗ trợ định vị!");
    }
});

// Chạy mặc định
getWeather("Hanoi");