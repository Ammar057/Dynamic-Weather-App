const userTab = document.querySelector("[data-userWeather]");
const searchTab = document.querySelector("[data-searchWeather]");
const userContainer = document.querySelector(".weather-container");
const grantAccessContainer = document.querySelector(".grant-location-container");
const searchForm = document.querySelector("[data-searchForm]");
const loadingScreen = document.querySelector(".loading-container");
const userInfoContainer = document.querySelector(".user-info-container");

//initail variables

let currentTab = userTab;    //by default humare app user tab mtlb "your weather" par open hogi aur uska background color geryish hoga
const API_KEY = "e6ebd25c6e40bfa5dbe4a956629243b7";
currentTab.classList.add("current-Tab");  //current tab ke corresponding jo bhi css properties hai usse css file  me list kar diya hai aur un properties ko add kar rahe hai 

 
getfromSessionStorage();
 
//creating functions that help to switch tabs with the help of addEventListener

function switchTab(clickedTab){
    if(clickedTab != currentTab){
       currentTab.classList.remove("current-Tab");
       currentTab = clickedTab;
       currentTab.classList.add("current-Tab");  //if I use clicked-tab class then I have to create this class in css also with same properties either do this or use current tab only as a class parameter

       if(!searchForm.classList.contains("active")){
        //kya search form wala conatiner is invisible then make it visible
          userInfoContainer.classList.remove("active");
          grantAccessContainer.classList.remove("active");
          searchForm.classList.add("active");
        }
        else{
            //main pehle search wale tab par hai aur ab your weather tab visible karna hai
            searchForm.classList.remove("active");
            userInfoContainer.classList.remove("active");
            //ab main your weather tab me aa gaya hu, to weather bhi display karana padega, so lets check local storage first for coordinates, if we 
            //have saved them there
            getfromSessionStorage();
        }

    }
    
}

userTab.addEventListener("click", () => {
    //pass clicked tab as input parameter
    switchTab(userTab);
});

searchTab.addEventListener("click", () => {
    //pass clicked tab as input parameter
    switchTab(searchTab);
});

//checks if coordinates are already present in session storage 
function getfromSessionStorage(){
    // humne humare sessionStorage k andar user-coordinate ke naam se humare coordinates store kiya hai agar kiye honge to
    const localCoordinates = sessionStorage.getItem("user-coordinates");   //finding session storage k andar koi user coordinate naam ke item hai. 
    // Jis bhi naam se save karoge uss naam se search kar sakte ho 
    if(!localCoordinates){
        //agar local coordinates nahi mile mtlb coordinates save nahi hai iss case me hum grant location access wala window show kar denge
       grantAccessContainer.classList.add("active"); 
    }
    //agar local coordinate present hai to unke lat, long ko use kar ke api call karo
    else{
        const coordinates = JSON.parse(localCoordinates); //converting local coordinates into json object
        fetchUserWeatherInfo(coordinates)  //ye function basically user k weather ko fetch kar ke lata hai
        //humare pass coordinates aa chuke hai lat aur long ab humne ye function create kiya hai jo coordinates ke aadhar par information fetch kar ke laaye through api call
    } 

}

//we are about to make an api call, so we need to show loader to uske liye grant access wala section hide karna padega 
//so grant access container hatao, loader dikhao, aur api call lagao
//creating a function to make an api call that will bring the location based on coordinates
async function fetchUserWeatherInfo(coordinates){
    const{latitude, longitude} = coordinates; //destructuring assignment to get lat and long from coordinates object dout what is destructing assignment
    //making grant access container invisible
    grantAccessContainer.classList.remove("active");
    //making loader visible
    loadingScreen.classList.add("active"); 

    //api call
    try{
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`);
        const data = await response.json();
        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");
        //humne abhi sirf isse visible karvaya hai abhi iske andar values ui par nahi daale uske liye hum ek alaga function likhte hai
        renderWeatherInfo(data);   //iska kaam basically ye hai ke data me se value nikal kar user-info container me put karna
    } 
    //hum loader dikha rahe hai aur humne api call kar de aur data aa chuka hai now we have to remove loader
    //weather ke jo information aayi hai hume uske show bhi karna padega through user info container
    catch(err){
        loadingScreen.classList.remove("active");
        alert("city not found, please try again")
    }
} 

function renderWeatherInfo(weatherInfo){
//mujhe UI par city name, code, desc, temp. windspeed, humidity, clouds ye sab chaihye to isliye hume html elements fetch karke laan honge
const cityName = document.querySelector("[data-cityName]");
const countryIcon = document.querySelector("[data-countryImage]");
const desc = document.querySelector("[data-weatherDesc]");
const weatherIcon = document.querySelector("[data-weatherIcon]");
const temp = document.querySelector("[data-temp]");
const windspeed = document.querySelector("[data-windSpeed]");
const humidity = document.querySelector("[data-humidity]");
const cloudiness = document.querySelector("[data-cloud]");

//fetch values from weather info object and put it in on UI element
//name object ka direct child hai
cityName.innerText = weatherInfo?.name; 
//for country icon hum ek cdn ka link use karenge aur uske andar country huamra sys ka child hai 
countryIcon.src = `https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`;
//for description hum pure object ke andar gaye aur pure object ke andar weather array ke 3rd position par description hai to hum usse index k through access karenge
desc.innerText = weatherInfo?.weather?.[0]?.description;   
//now for weather icon we will again use cdn link and pure weather object ke andar weather ke andar icon property hai
weatherIcon.src = `https://openweathermap.org/img/w/${weatherInfo?.weather?.[0]?.icon}.png`;
temp.innerText = `${weatherInfo?.main?.temp}°C`;
windspeed.innerText = `${weatherInfo?.wind?.speed} m/s`;
humidity.innerText = `${weatherInfo?.main?.humidity}%`;
cloudiness.innerText = `${weatherInfo?.clouds?.all}%`;
}

//coordinates nahi the huamre pass to humne coordinates find out kar liye using geolocation api
function getLocation(){
    //checking if geolocation is supported by browser
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(showPosition);
    }
    else{
        alert('no geolocation support available');
    }
}
//showPosition function k input parametrs me postion coordinates aa gaye hai
function showPosition(position){
     //creating an object named userCoordinates
     const userCoordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
    }

    //now jo coordinates hume mile usse hum session storage me store karenge  TL = 1:46:00 
    sessionStorage.setItem("user-coordinates", JSON.stringify(userCoordinates));   //converting the userCoordinates object into json string
    //we have saved the coordinates now we have to fetch and show on the UI
    fetchUserWeatherInfo(userCoordinates);   //must watch after 1:20:00 min for better understanding
}
//agar coordinates save nahi hai to grant access wala container aa jaaega aur grant access wale button par humne ek listner laga rakha hoga jo do kaam karega current position using geological api jab lat & long mil jaaye to usse session storage me save kara dega
//fetching the garnt access button through query selector
const grantAccessButton = document.querySelector("[data-grantAccess]");
grantAccessButton.addEventListener("click", getLocation)


//now search weather par click karne se ek input form open ho jaaeag jisme hum jis bhi city ka weather daalte hai to uska weather aa jaaega through api call
//fetching the input element using query selector
const searchInput = document.querySelector("[data-searchInput]");

searchForm.addEventListener("submit", (e) => {
    e.preventDefault();   //to prevent reloading of page on form submission
    let cityName = searchInput.value;
    if(cityName === "")
        return;
    else
        fetchSearchWeatherInfo(cityName); 
})

//yaha par hum ek async fucntion banaenge jo city ke aadhar par api call karega
async function fetchSearchWeatherInfo(city){ 
    //jab hum api call karenge to loading screen activate karenege
    loadingScreen.classList.add("active");
    userInfoContainer.classList.remove("active");
    grantAccessContainer.classList.remove("active");
    try{
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );
        const data = await response.json();
        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);
        searchInput.value = "";
    }
    catch(err){
        loadingScreen.classList.remove("active");
        alert("city not found");
    }
}