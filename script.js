// User authentication and favorites management
let currentUser = null;
let favorites = [];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('login-btn').addEventListener('click', showAuthModal);
    document.getElementById('signup-btn').addEventListener('click', () => {
        showAuthModal();
        showSignup();
    });
    document.getElementById('logout-btn').addEventListener('click', logout);
}

function checkLoginStatus() {
    const savedUser = localStorage.getItem('anyangUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showUserSection();
        loadFavorites();
    }
}

function showUserSection() {
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('user-section').classList.remove('hidden');
    document.getElementById('welcome-msg').textContent = `${currentUser.name}님 환영합니다!`;
    document.getElementById('favorites-tab').style.display = 'block';
}

function hideUserSection() {
    document.getElementById('login-section').classList.remove('hidden');
    document.getElementById('user-section').classList.add('hidden');
    document.getElementById('favorites-tab').style.display = 'none';
}

function showAuthModal() {
    document.getElementById('auth-modal').classList.remove('hidden');
    showLogin();
}

function hideAuthModal() {
    document.getElementById('auth-modal').classList.add('hidden');
}

function showLogin() {
    document.getElementById('login-form').classList.remove('hidden');
    document.getElementById('signup-form').classList.add('hidden');
}

function showSignup() {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('signup-form').classList.remove('hidden');
}

function login() {
    const userId = document.getElementById('login-id').value;
    const password = document.getElementById('login-password').value;
    
    if (!userId || !password) {
        alert('아이디와 비밀번호를 입력해주세요.');
        return;
    }
    
    // Simple authentication (in real app, this would be server-side)
    const savedUsers = JSON.parse(localStorage.getItem('anyangUsers') || '[]');
    const user = savedUsers.find(u => u.userId === userId && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('anyangUser', JSON.stringify(user));
        showUserSection();
        loadFavorites();
        hideAuthModal();
        alert('로그인 성공!');
    } else {
        alert('이메일 또는 비밀번호가 잘못되었습니다.');
    }
}

function signup() {
    const name = document.getElementById('signup-name').value;
    const userId = document.getElementById('signup-id').value;
    const password = document.getElementById('signup-password').value;
    
    if (!name || !userId || !password) {
        alert('모든 필드를 입력해주세요.');
        return;
    }
    
    const savedUsers = JSON.parse(localStorage.getItem('anyangUsers') || '[]');
    
    if (savedUsers.find(u => u.userId === userId)) {
        alert('이미 가입된 아이디입니다.');
        return;
    }
    
    const newUser = { name, userId, password };
    savedUsers.push(newUser);
    localStorage.setItem('anyangUsers', JSON.stringify(savedUsers));
    
    alert('회원가입 성공! 로그인해주세요.');
    showLogin();
}

function logout() {
    currentUser = null;
    favorites = [];
    localStorage.removeItem('anyangUser');
    document.getElementById('welcome-msg').textContent = '';
    hideUserSection();
    showMainTab('neighborhoods');
    alert('로그아웃되었습니다.');
}

function toggleFavorite(restaurantId, neighborhoodKey, isRestaurant) {
    if (!currentUser) {
        alert('즐겨찾기는 로그인 후 이용할 수 있습니다.');
        return;
    }
    
    const favoriteKey = `${neighborhoodKey}-${isRestaurant ? 'restaurant' : 'cafe'}-${restaurantId}`;
    const starElement = document.querySelector(`[data-favorite="${favoriteKey}"]`);
    
    if (favorites.includes(favoriteKey)) {
        favorites.splice(favorites.indexOf(favoriteKey), 1);
        starElement.classList.remove('favorited');
        starElement.textContent = '☆';
    } else {
        favorites.push(favoriteKey);
        starElement.classList.add('favorited');
        starElement.textContent = '⭐';
    }
    
    saveFavorites();
    updateFavoritesList();
}

function saveFavorites() {
    if (currentUser) {
        localStorage.setItem(`favorites-${currentUser.userId}`, JSON.stringify(favorites));
    }
}

function loadFavorites() {
    if (currentUser) {
        favorites = JSON.parse(localStorage.getItem(`favorites-${currentUser.userId}`) || '[]');
        updateFavoritesList();
    }
}

function updateFavoritesList() {
    const container = document.getElementById('saved-restaurants');
    
    if (favorites.length === 0) {
        container.innerHTML = '<p class="no-favorites">저장된 맛집이 없습니다. 별 아이콘을 클릭해서 맛집을 저장해보세요!</p>';
        return;
    }
    
    let favoritesHtml = '';
    favorites.forEach(favoriteKey => {
        const [neighborhoodKey, type, restaurantId] = favoriteKey.split('-');
        const neighborhood = neighborhoods[neighborhoodKey];
        const items = type === 'restaurant' ? neighborhood.restaurants : neighborhood.cafes;
        const item = items[parseInt(restaurantId)];
        
        if (item) {
            favoritesHtml += `
                <div class="restaurant-card">
                    <div class="restaurant-name">${item.icon || (type === 'restaurant' ? '🍽️' : '☕')} ${item.name}</div>
                    <div class="restaurant-comment">${item.comment}</div>
                    <div class="restaurant-meta">
                        <span class="neighborhood-tag">${neighborhood.name}</span>
                        <a href="${item.naverUrl}" target="_blank">네이버 지도</a>
                        <span class="hours">${item.hours}</span>
                    </div>
                </div>
            `;
        }
    });
    
    container.innerHTML = favoritesHtml;
}

function showMainTab(tab) {
    document.querySelectorAll('.main-content').forEach(content => {
        content.classList.remove('active');
    });
    document.querySelectorAll('.main-tab').forEach(button => {
        button.classList.remove('active');
    });
    
    if (tab === 'neighborhoods') {
        document.getElementById('neighborhoods-content').classList.add('active');
        document.querySelector('.main-tab').classList.add('active');
    } else if (tab === 'favorites') {
        document.getElementById('favorites-content').classList.add('active');
        document.getElementById('favorites-tab').classList.add('active');
        updateFavoritesList();
    }
}

// Restaurant and cafe data organized by neighborhood
const neighborhoods = {
    beomgye: {
        name: "범계역 (평촌)",
        description: "상업의 중심지, 번잡함 속 숨겨진 진주",
        restaurants: [
            {
                name: "파랑새야 (Bluebird)",
                icon: "🐔",
                comment: "범계역의 번잡함 속 숨겨진 맛집으로, 진하고 느끼하지 않은 테바사키가 일품입니다. 특히 점심에는 밥 리필이 가능하여 가성비 좋은 식사를 즐기려는 이들에게 사랑받는 곳입니다.",
                naverUrl: "https://map.naver.com/p/search/파랑새야",
                hours: "매일 11:30~21:30"
            },
            {
                name: "호랑이굴 (Tiger's Den)",
                icon: "🐅",
                comment: "해외 현지에서 배운 특별한 맛을 자랑하는 한우 대창전골 전문점입니다. 깔끔하고 쾌적한 공간에서 닭껍질 교자, 갈릭마요새우 등 독특한 메뉴와 함께 이색적인 맛을 경험해 보세요.",
                naverUrl: "https://map.naver.com/p/search/호랑이굴",
                hours: "매일 11:30~00:00 (Break Time 15:00~17:00)"
            },
            {
                name: "태뭉 (Taemung)",
                icon: "🍲",
                comment: "국물 요리가 생각날 때 방문하기 좋은 범계역 술집으로, 늦은 시간까지 운영하여 2차 장소로도 인기가 높습니다. 깔끔한 분위기에서 다양한 안주를 즐기기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/태뭉",
                hours: "일~목 17:00~02:00, 금~토 17:00~03:00"
            },
            {
                name: "리파인 (Refine)",
                icon: "🍻",
                comment: "애견 동반이 가능한 분위기 좋은 술집으로, 깔끔한 안주와 다양한 전통주를 맛볼 수 있습니다. 주말에는 예약이 필요할 정도로 인기가 많아 아늑한 모임을 가지기에 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/리파인",
                hours: "정보 없음"
            },
            {
                name: "미림식가 (Mirim Sikga)",
                icon: "🍜",
                comment: "프랜차이즈가 즐비한 범계에서 진정한 내공을 느낄 수 있는 숨겨진 맛집입니다. 닭한마리, 닭도리탕과 함께 깔끔하고 시원한 맛의 닭칼국수를 맛보세요.",
                naverUrl: "https://map.naver.com/p/search/미림식가",
                hours: "정보 없음"
            },
            {
                name: "등촌샤브샤브 (Deungchon Shabu-Shabu)",
                icon: "🍲",
                comment: "미나리와 버섯이 가득한 얼큰한 국물 샤브샤브로 유명한 곳입니다. 깔끔한 매장과 친절한 서비스, 그리고 맛있는 볶음밥까지 코스로 즐길 수 있어 점심 특선으로 인기가 많습니다.",
                naverUrl: "https://map.naver.com/p/search/등촌샤브샤브",
                hours: "매일 10:00~22:45 (Break Time 16:00~17:00)"
            },
            {
                name: "투파인즈피터 (Two Finds Peter)",
                icon: "🍝",
                comment: "분위기 좋은 재즈 음악이 흐르는 범계의 이국적인 양식당입니다. 홀이 넓고 깔끔하며, 특히 파스타와 리조또가 맛있어 데이트나 소규모 모임 장소로 강력히 추천합니다.",
                naverUrl: "https://map.naver.com/p/search/투파인즈피터",
                hours: "매일 11:00~22:00 (Break Time 15:00~17:00)"
            },
            {
                name: "아웃닭 (Outdak)",
                icon: "🍗",
                comment: "양이 푸짐한 치킨과 감자튀김으로 유명한 곳입니다. 네 가지 소스가 제공되어 취향에 따라 다채로운 맛을 즐길 수 있어, 친구들과의 모임이나 회식 장소로 인기가 많습니다.",
                naverUrl: "https://map.naver.com/p/search/아웃닭",
                hours: "일~목 16:00~00:00, 금~토 16:00~01:00"
            },
            {
                name: "중식당125 (Chinese Restaurant 125)",
                icon: "🥡",
                comment: "범계역에서 도보 1분 거리에 위치하여 접근성이 매우 뛰어난 중식당입니다. 바삭함과 풍부한 양을 자랑하는 탕수육과 든든한 퀄리티의 짜장면으로 현지인들에게 오랜 기간 사랑받고 있습니다.",
                naverUrl: "https://map.naver.com/p/search/중식당125",
                hours: "정보 없음"
            },
            {
                name: "구들장황소곱창 (Gudeuljang Hwangso Gopchang)",
                icon: "🍖",
                comment: "야외 테이블이 있어 노상 분위기를 즐기며 곱창과 술 한 잔을 할 수 있는 곳입니다. 콩나물과 부추, 김치를 함께 구워 먹는 것이 특징이며, 볶음밥으로 마무리하는 것이 별미입니다.",
                naverUrl: "https://map.naver.com/p/search/구들장황소곱창",
                hours: "매일 15:00~01:00"
            },
            {
                name: "가스등 (Gas Lamp)",
                icon: "🍻",
                comment: "아늑하고 캐주얼한 분위기의 술집으로, 혼술을 즐기기에도 좋습니다. 저렴한 가격의 안주와 함께 시원한 맥주를 마시며 편안한 시간을 보내기에 적합합니다.",
                naverUrl: "https://map.naver.com/p/search/가스등",
                hours: "정보 없음, 일요일 휴무"
            },
            {
                name: "세경식당 (Se-kyung Restaurant)",
                icon: "🥩",
                comment: "솥뚜껑에 미나리, 고사리, 고기를 함께 구워 먹는 방식이 매력적인 삼겹살집입니다. 야외 좌석이 있어 날씨 좋은 날 노상 분위기에서 식사하기 좋으며, 가성비 좋은 가격으로 인기가 있습니다.",
                naverUrl: "https://map.naver.com/p/search/세경식당",
                hours: "매일 17:00~22:00, 일요일 휴무"
            },
            {
                name: "김치칼국수 (Kimchi Kalguksu)",
                icon: "🍜",
                comment: "냉면처럼 시원한 냉칼국수가 유명한 곳입니다. 매콤한 양념장과 함께 먹는 차가운 칼국수 면은 더운 여름철 별미이며, 김치칼국수, 비빔밥 등 다양한 메뉴도 즐길 수 있습니다.",
                naverUrl: "https://map.naver.com/p/search/항아리냉칼국수",
                hours: "매일 11:00~22:00"
            },
            {
                name: "오루카 (Oruka)",
                icon: "🍣",
                comment: "분위기 있게 한 잔 하고 싶은 날 방문하기 좋은 이자카야입니다. 숙성 사시미를 비롯해 육해공 다양한 메뉴가 준비되어 있으며, 아늑하고 편안한 분위기가 데이트 장소로 적합합니다.",
                naverUrl: "https://map.naver.com/p/search/오루카",
                hours: "일~목 18:00~00:00, 금~토 17:00~00:00"
            },
            {
                name: "Big Spender",
                icon: "💰",
                comment: "범계역의 새로운 핫플레이스로 주목받는 곳입니다. 독특한 인테리어와 분위기로 젊은 층에게 인기가 많으며, 특별한 모임이나 데이트 장소로 적합합니다.",
                naverUrl: "https://map.naver.com/p/search/Big Spender 범계",
                hours: "정보 없음"
            }
        ],
        cafes: [
            {
                name: "크리에이티브 커피 (Creative Coffee)",
                icon: "☕",
                comment: "조용하고 차분한 분위기가 돋보이는 범계의 숨겨진 카페입니다. 코코넛 콜드브루와 같은 특색 있는 음료 메뉴가 다양하며, 직접 만드는 케이크가 특히 맛있기로 유명합니다.",
                naverUrl: "https://map.naver.com/p/search/크리에이티브커피",
                hours: "정보 없음"
            },
            {
                name: "카페 조각 (Cafe Sculpture)",
                icon: "🍰",
                comment: "디저트와 커피 음료가 모두 맛있고 인테리어가 아름다운 곳입니다. 체리 티라미수, 말차 쉐이크 등 다채로운 메뉴가 준비되어 있어 다양한 취향을 만족시킵니다.",
                naverUrl: "https://map.naver.com/p/search/카페 조각",
                hours: "매일 10:00~23:00"
            },
            {
                name: "카우치 (Couch)",
                comment: "범계역 바로 앞에 위치한 깔끔하고 세련된 인테리어의 카페입니다. 음료 외에 휘낭시에와 피스타치오가 대표 메뉴로 꼽히며, 다양한 색상의 의자가 인상적인 공간입니다.",
                naverUrl: "https://map.naver.com/p/search/카우치",
                hours: "정보 없음"
            },
            {
                name: "카페 비버 (Cafe Beaver)",
                icon: "🧁",
                comment: "세련된 그레이 톤 인테리어와 이국적인 야외 테라스를 갖춘 브런치 카페입니다. 직접 만드는 수제 디저트가 특히 맛있으며, 통창을 통해 개방감을 느낄 수 있어 편안한 휴식을 취하기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/카페 버터비버 범계",
                hours: "매일 10:00~23:00"
            },
            {
                name: "카페 반다이크 (Cafe 반다이크)",
                icon: "☕",
                comment: "크리스마스 트리와 귀여운 곰돌이 모양의 아이스 아메리카노가 인상적인 카페입니다. 범계의 붐비는 거리에서 벗어나 조용하고 예쁜 분위기를 즐길 수 있는 숨겨진 최애 카페입니다.",
                naverUrl: "https://map.naver.com/p/search/카페 반다이크 범계",
                hours: "정보 없음"
            },
            {
                name: "카페 모히 (Cafe 모히)",
                icon: "🍰",
                comment: "바나나푸딩과 무화과 케이크 등 다양한 디저트가 맛있는 미드센츄리 감성 카페입니다. 매장이 넓지는 않지만 아늑한 분위기에서 친구나 연인과 담소를 나누기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/카페 모히 범계",
                hours: "정보 없음"
            }
        ]
    },
    academy: {
        name: "평촌 학원가",
        description: "가성비와 퀄리티가 만나는 학생 중심지",
        restaurants: [
            {
                name: "정통 춘천닭갈비 (Authentic Chuncheon Dakgalbi)",
                icon: "🍲",
                comment: "학원가에서 가성비 좋은 가격으로 푸짐한 닭갈비를 즐길 수 있는 곳입니다. MSG 맛 없이 깔끔하며, 중간맛 양념이 특히 입맛에 착 붙어 많은 이들이 찾는 맛집입니다.",
                naverUrl: "https://map.naver.com/p/search/정통 춘천닭갈비 평촌",
                hours: "매일 11:30~21:00 (월요일 휴무)"
            },
            {
                name: "조가네갑오징어 (Jo's Squid)",
                icon: "🦑",
                comment: "매콤하고 중독성 있는 갑오징어 불고기로 유명한 곳입니다. 가족 외식 장소로 인기가 많으며, 볶음밥과 셀프바의 콩나물, 계란찜으로 매운맛을 중화시키며 즐길 수 있습니다.",
                naverUrl: "https://map.naver.com/p/search/조가네갑오징어",
                hours: "매일 11:00~22:00"
            },
            {
                name: "압구정하루 (Apgujeong Haru)",
                icon: "🍜",
                comment: "압구정에서 유명한 돈까스 및 냉모밀 맛집의 분점입니다. 학원가 특성상 웨이팅 없이 여유로운 식사가 가능하며, 부드러운 돈까스와 시원한 냉모밀 육수의 조합이 일품입니다.",
                naverUrl: "https://map.naver.com/p/search/압구정하루",
                hours: "매일 11:20~21:00 (Break Time 15:30~17:00, 월요일 휴무)"
            },
            {
                name: "스시정 (Sushi Jeong)",
                icon: "🍣",
                comment: "깔끔한 분위기에서 신선하고 맛있는 초밥을 즐길 수 있는 곳입니다. 런치 세트 메뉴가 있어 부담 없이 방문하기 좋으며, 혼밥을 즐기기에도 적합습니다.",
                naverUrl: "https://map.naver.com/p/search/스시정",
                hours: "매일 11:00~19:00 (Break Time 14:00~16:30, 일요일 휴무)"
            },
            {
                name: "맛찬들왕소금구이 (Wangsogeumgrill)",
                icon: "🥩",
                comment: "숙성된 삼겹살과 목살을 맛볼 수 있는 고기집입니다. 반찬이 푸짐하고 겉절이, 물김치 등이 특히 맛있어 메인 메뉴와 훌륭한 조화를 이룹니다.",
                naverUrl: "https://map.naver.com/p/search/맛찬들왕소금구이",
                hours: "매일 11:00~01:00"
            },
            {
                name: "얼룩말식당 (Zebra Restaurant)",
                icon: "🍱",
                comment: "일본 가정식 스타일의 가지덮밥과 우삼겹 스키야키로 유명한 곳입니다. 정갈하고 건강한 느낌의 음식과 독특한 분위기가 조화를 이루며, 현지인들 사이에서 인기가 높습니다.",
                naverUrl: "https://map.naver.com/p/search/얼룩말식당",
                hours: "매일 11:30~20:40 (Break Time 15:00~17:00, 일요일 휴무)"
            },
            {
                name: "그대만의 작은 공간",
                icon: "🍝",
                comment: "지하에 위치하여 찾기 어려울 수 있지만, 가성비 좋은 파스타와 와인을 맛볼 수 있는 숨겨진 맛집입니다. 아늑하고 분위기 좋은 공간에서 특별한 데이트를 즐기기에 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/그대만의작은공간",
                hours: "정보 없음"
            },
            {
                name: "파앤피 파스타하우스",
                icon: "🍕",
                comment: "미국 분위기를 풍기는 인테리어와 저렴한 가격에 비해 푸짐한 양의 파스타와 피자를 즐길 수 있는 곳입니다. 점심 시간에는 웨이팅이 있을 정도로 인기가 많습니다.",
                naverUrl: "https://map.naver.com/p/search/파앤피 파스타하우스 평촌학원가점",
                hours: "정보 없음"
            }
        ],
        cafes: [
            {
                name: "까딸란 (Catalán)",
                icon: "🥞",
                comment: "크레페가 특색 있는 카페로, 이국적이고 아름다운 인테리어가 매력적입니다. 딸기 마스카포네 크레페, 말차크림 라떼 등 다양한 메뉴가 있어 특별한 경험을 선사합니다.",
                naverUrl: "https://map.naver.com/p/search/카페 까딸란 평촌학원가",
                hours: "매일 11:00~23:00"
            },
            {
                name: "시그니쳐로스터스 (Signature Roasters)",
                icon: "☕",
                comment: "직접 로스팅한 원두로 수준 높은 커피를 맛볼 수 있는 곳입니다. 특히 핸드드립 커피와 라떼가 인상적이며, 깔끔하고 차분한 분위기에서 커피를 온전히 즐기기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/시그니쳐로스터스",
                hours: "매일 09:30~21:30"
            },
            {
                name: "카페 쁘띠뽀 (Cafe Petit Po)",
                icon: "🧁",
                comment: "아기자기하고 예쁜 외관과 크리스마스 분위기 인테리어가 인상적인 브런치 카페입니다. 요거트, 토스트, 샌드위치 등 다양한 메뉴가 있어 이른 시간 브런치를 즐기기에 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/카페 쁘띠뽀 평촌학원가",
                hours: "매일 08:00~20:30"
            },
            {
                name: "커스텀 커피 (Custom Coffee)",
                icon: "☕",
                comment: "고소하고 진한 커피 맛으로 유명한 곳입니다. 평촌 학원가에 위치해 있으며, 합리적인 가격에 맛있는 커피를 테이크아웃하거나 매장 내에서 잠시 머무르기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/커스텀커피",
                hours: "정보 없음"
            },
            {
                name: "페이딘",
                icon: "🥖",
                comment: "직접 만든 빵과 사케라또를 맛볼 수 있는 분위기 좋은 카페입니다. 목공업을 함께하여 아기자기한 소품이 많으며, 조용하고 편안한 분위기가 매력적입니다.",
                naverUrl: "https://map.naver.com/p/search/페이딘",
                hours: "정보 없음"
            },
            {
                name: "커피 브레이크",
                icon: "☕",
                comment: "드립 커피를 메인으로 하는 동네 카페로, 조용한 공간에서 여유롭게 휴식하거나 할 일을 하기 좋습니다. 인테리어와 소품들이 예쁘게 갖춰져 있어 분위기도 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/커피브레이크",
                hours: "정보 없음"
            }
        ]
    },
    dongpyeon: {
        name: "동편마을",
        description: "유럽풍 카페거리, 여유로운 미식의 공간",
        restaurants: [
            {
                name: "멘부쿠제면소 (Menbukujemyeonso)",
                icon: "🍜",
                comment: "매장에서 직접 족타 반죽으로 생면을 뽑아 일본 현지 우동의 쫄깃한 식감을 느낄 수 있는 전문점입니다. 해물우동, 붓가케우동 등 깊고 깔끔한 국물이 일품입니다.",
                naverUrl: "https://map.naver.com/p/search/멘부쿠제면소",
                hours: "매일 11:30~20:00 (Break Time 15:00~17:00)"
            },
            {
                name: "올라타파스 (Olatapas)",
                icon: "🥘",
                comment: "해산물 빠에야, 감바스 등 정통 스페인 요리를 맛볼 수 있는 곳입니다. 푸짐한 해산물과 짧은 파스타 면 피데오 등 이색적인 메뉴로 데이트나 소개팅 장소로 인기가 많습니다.",
                naverUrl: "https://map.naver.com/p/search/올라타파스",
                hours: "정보 없음, 화/월요일 휴무"
            },
            {
                name: "르디쉬 (Le Dishi)",
                icon: "🍝",
                comment: "프랑스 가정식을 표방하는 아담한 레스토랑으로, 어니언 수프와 라자냐, 뵈프 부르기뇽 등 깊고 정성스러운 요리를 맛볼 수 있습니다. 분위기 좋은 데이트나 기념일 장소로 적합합니다.",
                naverUrl: "https://map.naver.com/p/search/르디쉬",
                hours: "정보 없음"
            },
            {
                name: "육화몽 (Yukhwa Mong)",
                icon: "🔥",
                comment: "두툼한 통삼겹살과 통목살을 맛볼 수 있는 고기 전문점입니다. 직원들이 직접 고기를 구워주어 편하며, 쫄깃한 식감과 풍부한 육즙을 즐길 수 있어 회식 장소로도 인기가 많습니다.",
                naverUrl: "https://map.naver.com/p/search/육화몽",
                hours: "매일 15:00~22:00"
            },
            {
                name: "메리블루 (Mary Blue)",
                icon: "🥩",
                comment: "특1급 호텔 출신 셰프가 운영하는 캐주얼 다이닝 레스토랑입니다. 다양한 파스타, 스테이크, 피자를 맛볼 수 있으며, 아기 식기와 컵이 구비되어 있어 가족 단위 방문객에게도 편안한 공간입니다.",
                naverUrl: "https://map.naver.com/p/search/메리블루",
                hours: "정보 없음"
            },
            {
                name: "유가네본샤브칼국수 (Shabu Table)",
                icon: "🍲",
                comment: "넓고 깔끔한 매장으로 가족 모임이나 단체 회식에 좋은 샤브샤브 칼국수 전문점입니다. 주차 공간이 넓어 편리하며, 무한 리필 보리밥과 깔끔한 육수가 특히 인상적입니다.",
                naverUrl: "https://map.naver.com/p/search/유가네본샤브칼국수",
                hours: "매일 11:00~21:00"
            },
            {
                name: "우리콩손두부",
                icon: "🍲",
                comment: "동편마을에서 정성 가득한 집밥을 먹고 싶을 때 방문하기 좋은 곳입니다. 큼직한 청국장과 두부 요리를 맛볼 수 있으며, 조미료를 사용하지 않아 건강하고 담백한 맛이 일품입니다.",
                naverUrl: "https://map.naver.com/p/search/우리콩손두부",
                hours: "정보 없음"
            },
            {
                name: "인덕소바",
                icon: "🍜",
                comment: "지역 주민들이 많이 찾는 숨은 맛집으로, 여름에 더 맛있는 소바와 보리새우 수제비가 유명한 곳입니다. 깊은 국물과 쫄깃한 면발이 인상적이며, 깔끔한 분위기에서 식사하기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/인덕소바",
                hours: "정보 없음"
            }
        ],
        cafes: [
            {
                name: "카페 아톨 (Cafe Atoll)",
                icon: "🥐",
                comment: "동편마을에서 가장 맛있는 브런치 전문점으로 유명한 곳입니다. 다양한 브런치 메뉴와 커피를 즐길 수 있으며, 캐주얼하고 깔끔한 분위기가 데이트하기에 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/카페 아톨 동편마을",
                hours: "정보 없음"
            },
            {
                name: "샬로우 커피 안양 (Shallow Coffee Anyang)",
                icon: "☕",
                comment: "반려동물 동반이 가능한 힙한 분위기의 카페입니다. 통창으로 개방감이 좋고, 테라스 좌석도 마련되어 있어 여유로운 시간을 보내기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/샬로우커피",
                hours: "정보 없음"
            },
            {
                name: "고요하우스 (Goyohouse)",
                icon: "☕",
                comment: "아담하고 아늑한 분위기가 매력적인 카페입니다. 고요라떼, 코코넛말차클라우드 등 시그니처 메뉴가 인상적이며, 인테리어가 아름다워 사진 찍기에도 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/고요하우스",
                hours: "정보 없음"
            },
            {
                name: "갈릭레몬 (Garlic Lemon)",
                icon: "🧁",
                comment: "유럽 감성을 느낄 수 있는 빈티지하고 따뜻한 분위기의 브런치 카페입니다. 특히 츄러스가 맛있는 곳으로 유명하며, 다양한 스페인식 음료와 브런치 메뉴를 맛볼 수 있습니다.",
                naverUrl: "https://map.naver.com/p/search/갈릭레몬",
                hours: "매일 10:00~23:00"
            },
            {
                name: "키에라코트 (Kiera Court)",
                icon: "🍰",
                comment: "팬케이크, 파니니 등 다양한 브런치 메뉴를 맛볼 수 있는 카페입니다. 리코타치즈와 햄 샌드위치, 더치베이비 팬케이크가 인기 메뉴이며, 테라스 좌석도 마련되어 있습니다.",
                naverUrl: "https://map.naver.com/p/search/키에라코트",
                hours: "매일 10:30~22:00"
            },
            {
                name: "로로러버스",
                icon: "🧁",
                comment: "빙수 맛집으로 유명한 예쁜 카페입니다. 깔끔한 인테리어와 맛있는 디저트, 좋은 원두 맛이 어우러져 더운 날씨에 특히 방문하기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/로로러버스",
                hours: "정보 없음"
            },
            {
                name: "그라비에",
                icon: "☕",
                comment: "테라스가 있는 예쁜 동편마을 카페로, 커피 맛이 좋고 디저트가 맛있는 곳입니다. 조용하고 분위기가 좋아 작업이나 공부를 하러 방문하기에 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/그라비에",
                hours: "정보 없음"
            }
        ]
    },
    baegun: {
        name: "백운호수",
        description: "자연 속 힐링, 가족 모임의 명소",
        restaurants: [
            {
                name: "백운재 (Baegunjae)",
                icon: "🍱",
                comment: "신선한 쌈채소가 무한리필로 제공되는 한정식 전문점입니다. 제육볶음과 떡갈비가 맛있으며, 넓은 주차장이 있어 차를 가지고 방문하기에 편리합니다.",
                naverUrl: "https://map.naver.com/p/search/백운재",
                hours: "정보 없음"
            },
            {
                name: "와우리장작구이 (Waurijangjak-gui)",
                icon: "🔥",
                comment: "양이 푸짐한 오리 장작구이 전문점으로, 오리고기를 즐기지 않는 사람도 맛있게 먹을 수 있을 정도로 잡내가 없습니다. 넉넉한 반찬과 후식 국수까지 있어 푸짐한 식사를 제공합니다.",
                naverUrl: "https://map.naver.com/p/search/와우리장작구이",
                hours: "정보 없음"
            },
            {
                name: "남현골 (Namhyeongol)",
                icon: "🥟",
                comment: "가족 외식 장소로 인기가 많은 만두전골 전문점입니다. 푸짐한 만두와 깔끔한 국물 맛이 일품이며, 특히 김치만두는 아이들도 부담 없이 즐길 수 있을 정도로 맵지 않습니다.",
                naverUrl: "https://map.naver.com/p/search/남현골",
                hours: "정보 없음"
            },
            {
                name: "선비묵집 (Sunbi Muk-jip)",
                icon: "🍜",
                comment: "묵 요리 전문점으로, 묵 정식과 쟁반국수 등 다양한 메뉴를 맛볼 수 있습니다. 백운호수 주변 음식점 중 비교적 저렴한 가격에 건강한 한 끼를 즐기기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/선비묵집",
                hours: "매일 11:30~21:00"
            },
            {
                name: "농군의 집",
                icon: "🍱",
                comment: "소불고기전골과 솥밥이 맛있는 한식 전문점입니다. 직접 만든 밤묵과 더덕무침 등 밑반찬이 깔끔하고 정갈하며, 식사 후 구수한 누룽지까지 즐길 수 있어 만족도가 높습니다.",
                naverUrl: "https://map.naver.com/p/search/농군의집",
                hours: "매일 11:00~21:00 (Break Time 15:30~17:00)"
            }
        ],
        cafes: [
            {
                name: "코코테로 (Coco Tero)",
                icon: "☕",
                comment: "식물원 콘셉트의 이색 카페로, 야외 테라스에서 반려견 동반이 가능합니다. 온실 속에서 커피를 즐기는 듯한 독특한 분위기와 아름다운 인테리어가 인상적입니다.",
                naverUrl: "https://map.naver.com/p/search/카페 코코테로",
                hours: "정보 없음, 월요일 휴무"
            },
            {
                name: "명장시대 (Myeongjang Sidae)",
                icon: "🥖",
                comment: "백운호수 옆에 위치한 베이커리 카페로, 명장이 직접 만든 빵과 디저트를 맛볼 수 있습니다. 백운호수와 산의 경치를 감상하며 여유를 즐길 수 있으며, 넓은 주차장이 편리합니다.",
                naverUrl: "https://map.naver.com/p/search/명장시대",
                hours: "매일 10:00~22:00"
            },
            {
                name: "카페 모테이 (Cafe Motei)",
                icon: "🧁",
                comment: "2층 야외 테라스가 있는 분위기 좋은 베이커리 카페입니다. 케이크와 머핀, 마들렌 등 다양한 디저트가 눈에 띄며, 백운호수 인근 카페 중 비교적 저렴한 가격으로 가성비가 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/카페 모테이",
                hours: "정보 없음"
            },
            {
                name: "그린플래그커피 (Green Flag Coffee)",
                icon: "☕",
                comment: "백운호수가 한눈에 보이는 전망 좋은 카페입니다. 멋진 인테리어와 함께 커피 맛도 훌륭하며, 특히 케이크가 맛있어 디저트를 즐기기에 좋은 곳입니다.",
                naverUrl: "https://map.naver.com/p/search/그린플래그커피",
                hours: "정보 없음"
            },
            {
                name: "카페 흙과나무",
                icon: "☕",
                comment: "65세 이상 고객 또는 아이와 함께 방문 시 특별 할인 혜택이 있어 가족 단위 방문에 가성비가 좋습니다. 넓은 야외 테라스와 뷰가 좋아 편안하게 쉬어가기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/카페 흙과나무 백운호수",
                hours: "정보 없음"
            },
            {
                name: "백운제빵소",
                icon: "🍞",
                comment: "백운호수 근처에 위치한 베이커리 카페로, 숲속 뷰를 감상하며 맛있는 빵을 즐길 수 있는 곳입니다. 베이커리 메뉴가 다양하고 뷰가 좋아 많은 이들이 찾습니다.",
                naverUrl: "https://map.naver.com/p/search/백운제빵소",
                hours: "정보 없음"
            }
        ]
    },
    ilbangga: {
        name: "안양일번가",
        description: "안양의 클래식한 중심, 오래된 맛의 보고",
        restaurants: [
            {
                name: "재본소 (Jae-bon-so)",
                icon: "🥩",
                comment: "드라이에이징된 소고기와 돼지고기를 맛볼 수 있는 고기 전문점입니다. 고기 퀄리티가 뛰어나고, 된장찌개 등 다른 메뉴들도 훌륭해 만족도가 높습니다.",
                naverUrl: "https://map.naver.com/p/search/재본소",
                hours: "매일 12:00~22:00 (Break Time 15:00~16:00)"
            },
            {
                name: "춘장 (Chun-jang)",
                icon: "🥡",
                comment: "안양일번가에서 오랫동안 사랑받아온 중식당입니다. 저렴한 가격에 비해 뛰어난 맛과 퀄리티를 자랑하는 간짜장이 대표 메뉴이며, 혼밥하기에도 좋은 곳입니다.",
                naverUrl: "https://map.naver.com/p/search/춘장",
                hours: "정보 없음"
            },
            {
                name: "동해오징어보쌈 (Donghae Ojingeo Bossam)",
                icon: "🦑",
                comment: "매콤한 오징어볶음으로 유명한 맛집입니다. 매운맛이 중독성이 강하며, 함께 나오는 동치미와 함께 먹으면 환상의 궁합을 자랑합니다.",
                naverUrl: "https://map.naver.com/p/search/동해오징어보쌈",
                hours: "정보 없음"
            },
            {
                name: "안양 감자탕",
                icon: "🍲",
                comment: "오랜 기간 현지인들의 사랑을 받아온 감자탕 전문점입니다. 깊고 진한 국물 맛이 일품이며, 푸짐한 양으로 든든한 한 끼 식사를 즐길 수 있습니다.",
                naverUrl: "https://map.naver.com/p/search/안양 감자탕",
                hours: "정보 없음"
            },
            {
                name: "스시스토리",
                icon: "🍣",
                comment: "안양일번가에서 오랜 기간 자리를 지켜온 초밥 전문점입니다. 신선한 초밥을 맛볼 수 있으며, 깔끔한 분위기에서 혼자서도 편안하게 식사하기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/스시스토리",
                hours: "정보 없음"
            }
        ],
        cafes: [
            {
                name: "소사이어티카페 (Society Cafe)",
                icon: "☕",
                comment: "커피와 크로플 모두 맛있기로 유명한 안양일번가의 인기 카페입니다. 깔끔하고 아늑한 분위기에서 데이트나 소규모 모임을 즐기기 좋으며, 테이크아웃 할인도 제공합니다.",
                naverUrl: "https://map.naver.com/p/search/소사이어티카페",
                hours: "정보 없음"
            },
            {
                name: "시에나커피로스터스 (Sienna Coffee Roasters)",
                icon: "☕",
                comment: "밀크티와 티라미수 케이크가 특히 맛있고, 내부 인테리어가 아름다워 데이트 장소로 인기가 많습니다. 조용한 분위기에서 커피와 디저트를 즐기기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/시에나커피로스터스",
                hours: "정보 없음"
            },
            {
                name: "누누가 소문난 밀크티 (Nunu's Famous Milk Tea)",
                icon: "🧋",
                comment: "진하고 다양한 맛의 밀크티를 맛볼 수 있는 카페입니다. 흔하지 않은 메뉴와 함께 깔끔하고 예쁜 분위기가 어우러져 밀크티를 좋아하는 이들에게 특히 추천합니다.",
                naverUrl: "https://map.naver.com/p/search/누누가 소문난 밀크티 안양일번가",
                hours: "정보 없음"
            },
            {
                name: "카페 굿웨더",
                icon: "☕",
                comment: "안양일번가에서 인기가 많은 예쁜 카페입니다. 테이블 옆의 돌담 등 독특한 인테리어가 인상적이며, 편안한 의자가 마련되어 있어 쉬어가기 좋은 공간입니다.",
                naverUrl: "https://map.naver.com/p/search/카페 굿웨더 안양일번가",
                hours: "정보 없음"
            },
            {
                name: "카페 디어디디",
                icon: "☕",
                comment: "조용한 분위기에서 편안하게 담소를 나누기 좋은 곳입니다. 감성적이고 아늑한 인테리어가 돋보이며, 다양한 음료 메뉴가 있어 취향에 맞게 즐길 수 있습니다.",
                naverUrl: "https://map.naver.com/p/search/카페 디어디디 안양역",
                hours: "정보 없음"
            }
        ]
    },
    daengridan: {
        name: "댕리단길",
        description: "새롭게 떠오르는 트렌드 거리",
        restaurants: [
            {
                name: "얼룩말식당 (Zebra Restaurant)",
                icon: "🍱",
                comment: "일본 가정식 스타일의 정갈하고 건강한 음식을 제공하는 곳입니다. 가지덮밥, 우삼겹 스키야키 등 독특한 메뉴가 인상적이며, 깔끔한 분위기가 데이트 장소로 적합합니다.",
                naverUrl: "https://map.naver.com/p/search/얼룩말식당",
                hours: "정보 없음, 일요일 휴무"
            },
            {
                name: "깜장콩",
                icon: "🥡",
                comment: "중국식 요리를 현대적으로 재해석한 맛집입니다. 저렴한 가격에 훌륭한 퀄리티의 간짜장을 맛볼 수 있으며, 혼자서도 편하게 식사하기 좋은 곳입니다.",
                naverUrl: "https://map.naver.com/p/search/깜장콩",
                hours: "정보 없음"
            },
            {
                name: "맛나손칼국수",
                icon: "🍜",
                comment: "해물칼국수와 들깨칼국수가 일품인 숨은 맛집입니다. 맛보기 보리밥과 깔끔한 반찬이 함께 제공되어 푸짐하고 든든한 한 끼를 즐길 수 있습니다.",
                naverUrl: "https://map.naver.com/p/search/맛나손칼국수",
                hours: "정보 없음"
            },
            {
                name: "무진장식당",
                icon: "🍱",
                comment: "푸짐한 양과 감칠맛 나는 양념이 일품인 제육쌈밥 전문점입니다. 안양1번가와 멀지 않은 곳에 위치해 있으며, 현지인들 사이에서 가성비 좋은 맛집으로 인기가 많습니다.",
                naverUrl: "https://map.naver.com/p/search/무진장식당",
                hours: "정보 없음"
            }
        ],
        cafes: [
            {
                name: "카페 예과",
                icon: "☕",
                comment: "안양 중앙시장 근처에 위치한 분위기 좋은 카페입니다. 깔끔하고 감성적인 인테리어가 돋보이며, 커피와 디저트가 맛있어 편하게 쉬어가기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/카페 예과 안양중앙시장",
                hours: "정보 없음"
            },
            {
                name: "언아이콘",
                icon: "☕",
                comment: "감성적인 분위기와 독특한 인테리어로 젊은 층에게 인기가 많은 카페입니다. 안양역 근처에 위치해 있으며, 커피를 마시며 여유를 즐기기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/언아이콘",
                hours: "정보 없음"
            }
        ]
    },
    artpark: {
        name: "안양예술공원",
        description: "자연 속 식도락, 계곡과 함께하는 힐링",
        restaurants: [
            {
                name: "봉암식당 (Bongam Sikdang)",
                icon: "🍲",
                comment: "계곡 바로 옆에 위치하여 여름철 물놀이를 하며 백숙을 즐기기 좋은 곳입니다. 시원한 계곡물에 발을 담그고 식사를 할 수 있어, 자연 속에서 최고의 힐링을 선사합니다.",
                naverUrl: "https://map.naver.com/p/search/봉암식당",
                hours: "매일 10:00~21:40"
            },
            {
                name: "촌골 (Chongol)",
                icon: "🍲",
                comment: "계곡과 식당이 이어져 있어, 식사 중에 계곡으로 내려가 발을 담그고 시원하게 쉬기 좋습니다. 국물이 진하고 살이 부드러운 백숙이 특히 맛있어 가족 모임 장소로 적합합니다.",
                naverUrl: "https://map.naver.com/p/search/촌골",
                hours: "정보 없음"
            },
            {
                name: "폭포수식당 (Pokposu Sikdang)",
                icon: "🍲",
                comment: "더운 여름 시원한 계곡물에 발을 담그고 백숙을 먹을 수 있는 곳입니다. 음식 맛도 좋고, 시끌벅적한 분위기에서 활기찬 식사를 즐기기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/폭포수식당",
                hours: "정보 없음"
            },
            {
                name: "택이네조개전골",
                icon: "🦪",
                comment: "푸짐한 양의 조개전골과 깔끔한 맛의 칼국수를 맛볼 수 있는 곳입니다. 넓은 주차 공간이 마련되어 있으며, 점심에는 칼국수 가성비가 좋아 인기가 많습니다.",
                naverUrl: "https://map.naver.com/p/search/택이네조개전골",
                hours: "정보 없음"
            },
            {
                name: "가마솥 손두부",
                icon: "🍲",
                comment: "가마솥에서 직접 만든 두부로 만든 청국장이 유명한 곳입니다. 깔끔하고 정갈한 반찬이 무한 리필되며, 사장님이 친절하여 마음 편한 식사를 즐길 수 있습니다.",
                naverUrl: "https://map.naver.com/p/search/가마솥손두부",
                hours: "정보 없음"
            }
        ],
        cafes: [
            {
                name: "카페 어반스케치 (Cafe Urban Sketch)",
                icon: "☕",
                comment: "붉은 벽돌이 매력적인 아름다운 외관을 자랑하는 카페입니다. 건물 내부와 외부가 모두 예술적이며, 음료 맛도 훌륭하여 방문객들에게 좋은 인상을 남깁니다.",
                naverUrl: "https://map.naver.com/p/search/카페 어반스케치 안양예술공원",
                hours: "정보 없음"
            },
            {
                name: "힌터하우스 (Hinterhaus)",
                icon: "☕",
                comment: "넓은 매장과 아름다운 뷰가 인상적인 카페입니다. 주차는 조금 어려울 수 있지만, 옆 공영주차장을 이용하면 편리하며, 반려동물 동반이 가능하여 함께 방문하기 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/힌터하우스",
                hours: "정보 없음"
            },
            {
                name: "사이숲 (Saisup)",
                icon: "🥐",
                comment: "예쁘게 꾸며진 안양예술공원 인근의 브런치 카페입니다. 분수와 인공 도랑의 물소리가 마음을 편안하게 하며, 메뉴와 음료가 다양해 선택의 폭이 넓습니다.",
                naverUrl: "https://map.naver.com/p/search/사이숲",
                hours: "정보 없음"
            },
            {
                name: "수목원가는길 (Sumokwon Ganeun-gil)",
                icon: "☕",
                comment: "안양예술공원 내에 위치하여 분위기가 좋은 카페입니다. 넓은 매장과 아름다운 테라스가 있어 여유롭게 시간을 보내기 좋으며, 팥빙수와 같은 계절 메뉴도 인기가 많습니다.",
                naverUrl: "https://map.naver.com/p/search/수목원가는길",
                hours: "정보 없음"
            },
            {
                name: "카페 리오",
                icon: "☕",
                comment: "안양예술공원의 계곡을 바라보며 차를 마실 수 있는 아름다운 뷰 카페입니다. 음료도 맛있지만 특히 와플이 인상적이며, 뷰가 예뻐 사진 찍기에도 좋습니다.",
                naverUrl: "https://map.naver.com/p/search/카페 리오 안양예술공원",
                hours: "정보 없음"
            },
            {
                name: "커피동 석수리",
                icon: "🍰",
                comment: "안양예술공원 계곡 인근에 위치한 카페로, 바스크 치즈케이크와 당근 케이크가 맛있습니다. 화장실이 남녀 분리되어 있고 깨끗하게 관리되어 있어 이용하기 편리합니다.",
                naverUrl: "https://map.naver.com/p/search/커피동 석수리",
                hours: "정보 없음"
            }
        ]
    }
};

function showNeighborhood(key) {
    const neighborhood = neighborhoods[key];
    if (!neighborhood) return;

    const content = document.getElementById('neighborhood-content');
    content.innerHTML = `
        <div class="neighborhood-header">
            <h1>${neighborhood.name}</h1>
            <p class="neighborhood-description">${neighborhood.description}</p>
        </div>
        
        <div class="category-tabs">
            <button class="tab-button active" onclick="showTab('restaurants-${key}', this)">맛집</button>
            <button class="tab-button" onclick="showTab('cafes-${key}', this)">카페</button>
        </div>
        
        <div id="restaurants-${key}" class="tab-content active">
            <div class="restaurant-grid">
                ${neighborhood.restaurants.map((restaurant, index) => `
                    <div class="restaurant-card">
                        <div class="restaurant-name">
                            ${restaurant.icon || '🍽️'} ${restaurant.name}
                            <span class="star-icon" data-favorite="${key}-restaurant-${index}" onclick="toggleFavorite(${index}, '${key}', true)">☆</span>
                        </div>
                        <div class="restaurant-comment">${restaurant.comment}</div>
                        <div class="restaurant-meta">
                            <a href="${restaurant.naverUrl}" target="_blank">네이버 지도</a>
                            <span class="hours">${restaurant.hours}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div id="cafes-${key}" class="tab-content">
            <div class="restaurant-grid">
                ${neighborhood.cafes.map((cafe, index) => `
                    <div class="restaurant-card">
                        <div class="restaurant-name">
                            ${cafe.icon || '☕'} ${cafe.name}
                            <span class="star-icon" data-favorite="${key}-cafe-${index}" onclick="toggleFavorite(${index}, '${key}', false)">☆</span>
                        </div>
                        <div class="restaurant-comment">${cafe.comment}</div>
                        <div class="restaurant-meta">
                            <a href="${cafe.naverUrl}" target="_blank">네이버 지도</a>
                            <span class="hours">${cafe.hours}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    document.getElementById('neighborhood-detail').classList.remove('hidden');
    updateStarStates();
}

function updateStarStates() {
    if (!currentUser) return;
    
    favorites.forEach(favoriteKey => {
        const starElement = document.querySelector(`[data-favorite="${favoriteKey}"]`);
        if (starElement) {
            starElement.classList.add('favorited');
            starElement.textContent = '⭐';
        }
    });
}

function hideNeighborhood() {
    document.getElementById('neighborhood-detail').classList.add('hidden');
}

function showTab(tabId, buttonElement) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });
    
    // Show selected tab and mark button as active
    document.getElementById(tabId).classList.add('active');
    buttonElement.classList.add('active');
}