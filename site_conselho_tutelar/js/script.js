// Substitua 'SUA_CHAVE_DE_API' pela sua chave real do Google Maps
const googleMapsApiKey = 'AIzaSyCw6SOgPsTm4KA8knlQs0gZO_2OSET5xyQ';

document.addEventListener('DOMContentLoaded', () => {
    // === LÓGICA PARA CARREGAR O BANNER DINAMICAMENTE ===
    const bannerContainer = document.querySelector('.banner-container');
    if (bannerContainer) {
        const pagePath = window.location.pathname;
        let mediaElement;
        let mediaPath;

        if (pagePath.includes('index.html')) {
            mediaPath = 'images/crianca.jpg'; 
            mediaElement = document.createElement('img');
            mediaElement.src = mediaPath;
            mediaElement.alt = 'Foto da criança';
        } else if (pagePath.includes('denuncia.html')) {
            mediaPath = 'videos/denuncia.mp4';
            mediaElement = document.createElement('video');
            mediaElement.src = mediaPath;
            mediaElement.autoplay = true;
            mediaElement.loop = true;
            mediaElement.muted = true;
            mediaElement.playsInline = true;
        } else if (pagePath.includes('faq.html')) {
            mediaPath = 'images/interrogacao.jpg';
            mediaElement = document.createElement('img');
            mediaElement.src = mediaPath;
            mediaElement.alt = 'Banner de Dúvidas Frequentes';
        } else if (pagePath.includes('recursos.html')) {
            mediaPath = 'images/recursos.jpg';
            mediaElement = document.createElement('img');
            mediaElement.src = mediaPath;
            mediaElement.alt = 'Banner de Recursos Educativos';
        } else if (pagePath.includes('agente-dashboard.html')) {
            mediaPath = 'images/dashboard.jpg';
            mediaElement = document.createElement('img');
            mediaElement.src = mediaPath;
            mediaElement.alt = 'Banner do Dashboard do Agente';
        } else if (pagePath.includes('agente-login.html')) {
            mediaPath = 'images/login.jpg';
            mediaElement = document.createElement('img');
            mediaElement.src = mediaPath;
            mediaElement.alt = 'Banner da página de Login';
        } else if (pagePath.includes('localizar.html')) {
            mediaPath = 'images/mapa.jpg';
            mediaElement = document.createElement('img');
            mediaElement.src = mediaPath;
            mediaElement.alt = 'Banner da página de Localização';
        }

        if (mediaElement) {
            bannerContainer.appendChild(mediaElement);
        }
    }

    // === LÓGICA DO FORMULÁRIO DE DENÚNCIA ===
    const denunciaForm = document.getElementById('denunciaForm');
    if (denunciaForm) {
        denunciaForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const nome = document.getElementById('nome').value;
            const contato = document.getElementById('contato').value;
            const denuncia = document.getElementById('denuncia').value;
            const anonimo = document.getElementById('anonimo').checked;

            alert("Enviando denúncia...");

            try {
                const response = await fetch('http://localhost:3000/api/denuncias', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ nome, contato, denuncia, anonimo }),
                });

                const result = await response.json();

                if (response.ok) {
                    alert('Denúncia enviada com sucesso! Agradecemos sua colaboração.');
                    denunciaForm.reset();
                } else {
                    alert(`Erro ao enviar a denúncia: ${result.message}`);
                }
            } catch (error) {
                console.error('Erro na requisição:', error);
                alert('Erro na conexão com o servidor. Tente novamente mais tarde.');
            }
        });
    }

    // === LÓGICA DO LOGIN DO AGENTE ===
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            try {
                const response = await fetch('http://localhost:3000/api/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ username, password }),
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    window.location.href = 'agente-dashboard.html';
                } else {
                    alert('Usuário ou senha inválidos.');
                }
            } catch (error) {
                console.error('Erro na requisição:', error);
                alert('Erro na conexão com o servidor.');
            }
        });
    }

    // === LÓGICA DO DASHBOARD DO AGENTE ===
    if (window.location.pathname.includes('agente-dashboard.html')) {
        loadDenuncias();
    }

    async function loadDenuncias() {
        const denunciasPainel = document.getElementById('denuncias-painel');
        if (!denunciasPainel) return;

        denunciasPainel.innerHTML = '<p>Carregando denúncias...</p>';

        try {
            const response = await fetch('http://localhost:3000/api/denuncias');
            const result = await response.json();

            if (response.ok && result.success && result.denuncias.length > 0) {
                let htmlContent = '<table><thead><tr><th>Data</th><th>Nome/Contato</th><th>Denúncia</th><th>Status</th></tr></thead><tbody>';
                result.denuncias.forEach(denuncia => {
                    const status = denuncia.anonimo === 1 ? 'Anônimo' : 'Identificado';
                    const nome = denuncia.anonimo === 1 ? 'Anônimo' : denuncia.nome;
                    htmlContent += `
                        <tr>
                            <td>${new Date(denuncia.data_denuncia).toLocaleDateString()}</td>
                            <td>${nome}</td>
                            <td>${denuncia.descricao}</td>
                            <td>${status}</td>
                        </tr>
                    `;
                });
                htmlContent += '</tbody></table>';
                denunciasPainel.innerHTML = htmlContent;
            } else {
                denunciasPainel.innerHTML = '<p>Nenhuma denúncia encontrada.</p>';
            }
        } catch (error) {
            console.error('Erro ao carregar denúncias:', error);
            denunciasPainel.innerHTML = '<p class="error-message">Erro ao carregar denúncias. Verifique a conexão com o servidor.</p>';
        }
    }

    // === LÓGICA DE LOCALIZAÇÃO DO GOOGLE MAPS ===
    if (window.location.pathname.includes('localizar.html')) {
        loadGoogleMapsScript();
    }
});

// A função initMap é chamada pela API do Google Maps após o carregamento
function initMap() {
    const mapDiv = document.getElementById("map");
    if (!mapDiv) {
        console.error("Erro: O elemento com id='map' não foi encontrado.");
        return;
    }

    const initialLocation = { lat: -23.55052, lng: -46.633308 };
    let map = new google.maps.Map(mapDiv, {
        center: initialLocation,
        zoom: 12,
    });
    
    // Configura a barra de pesquisa
    const input = document.getElementById("pac-input");
    if (input) {
        const searchBox = new google.maps.places.SearchBox(input);
        map.controls[google.maps.ControlPosition.TOP_LEFT].push(input);

        map.addListener("bounds_changed", () => {
            searchBox.setBounds(map.getBounds());
        });

        let markers = [];
        searchBox.addListener("places_changed", () => {
            const places = searchBox.getPlaces();
            if (places.length == 0) return;
            
            markers.forEach(marker => marker.setMap(null));
            markers = [];
            
            const bounds = new google.maps.LatLngBounds();
            places.forEach(place => {
                if (!place.geometry || !place.geometry.location) return;

                const newMarker = new google.maps.Marker({
                    map,
                    title: place.name,
                    position: place.geometry.location,
                });
                markers.push(newMarker);
                
                if (place.geometry.viewport) {
                    bounds.union(place.geometry.viewport);
                } else {
                    bounds.extend(place.geometry.location);
                }
            });
            map.fitBounds(bounds);
        });
    }

    // Tenta obter a localização do usuário e, se conseguir, busca os conselhos próximos
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const userLatLng = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                map.setCenter(userLatLng);
                
                new google.maps.Marker({
                    position: userLatLng,
                    map: map,
                    title: "Sua Localização"
                });

                findNearbyPlaces(map, userLatLng);
            },
            () => {
                // Se a geolocalização falhar, apenas busca conselhos a partir da localização padrão
                findNearbyPlaces(map, initialLocation);
            }
        );
    } else {
        // Se o navegador não suporta, também busca a partir da localização padrão
        findNearbyPlaces(map, initialLocation);
    }
}

function findNearbyPlaces(map, location) {
    const service = new google.maps.places.PlacesService(map);
    const request = {
        location: location,
        radius: '50000', // Aumentei o raio para 50km
        type: ['government', 'local_government_office'], 
        keyword: 'Conselho Tutelar',
    };

    service.nearbySearch(request, (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
            results.forEach(place => {
                new google.maps.Marker({
                    map: map,
                    position: place.geometry.location,
                    title: place.name
                });
            });
            console.log(`Encontrados ${results.length} Conselhos Tutelares próximos.`);
        } else {
            console.error('Erro ao buscar locais:', status);
        }
    });
}

function handleLocationError(browserHasGeolocation, mapDiv) {
    mapDiv.innerHTML = browserHasGeolocation
        ? "Erro: O serviço de geolocalização falhou. Tente novamente mais tarde."
        : "Erro: Seu navegador não suporta geolocalização.";
    mapDiv.classList.add('error-message');
}

function loadGoogleMapsScript() {
    if (document.querySelector('script[src*="maps.googleapis.com"]')) {
        return;
    }
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${googleMapsApiKey}&callback=initMap&libraries=places`;
    script.async = true;
    script.onerror = () => {
        console.error("Falha ao carregar o script da API do Google Maps. Verifique a chave de API.");
    };
    document.head.appendChild(script);
}

// Torna a função initMap acessível globalmente
window.initMap = initMap;