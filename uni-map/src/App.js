import React, { useState } from 'react';
import Map, { Marker, Popup } from 'react-map-gl';

// 👇 이 줄이 중요합니다! (버전 2.x용 CSS)
import 'mapbox-gl/dist/mapbox-gl.css'; 
import './App.css';

// 👇 [아까 빠뜨린 부분!] 여기서 파일을 불러와야 에러가 안 납니다.
import initialUniversities from './data/universities.json';

// ==========================================
// [중요] 아까 복사해둔 Mapbox 토큰을 다시 넣어주세요!
const MAPBOX_TOKEN = "pk.eyJ1Ijoic3ViMjAyNSIsImEiOiJjbWpyMmowYmM0ZHl6M2Rwc3IzNGoydWl4In0.N-CsybqjOVt8kgasL4VBiA";
// ==========================================

function App() {
  const [selectedUni, setSelectedUni] = useState(null);
  const [savedUnis, setSavedUnis] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // [NEW] 마우스가 올라간 대학을 기억하는 상태
  const [hoveredUniId, setHoveredUniId] = useState(null);

  const [rankScope, setRankScope] = useState('world'); 
  const [selectedMajor, setSelectedMajor] = useState(null); 

  const getDisplayRank = (uni) => {
    if (selectedMajor) {
      if (rankScope === 'world') return uni.ranks.major_world[selectedMajor] || 999;
      if (rankScope === 'country') return uni.ranks.major_country[selectedMajor] || 999;
      return 999;
    } else {
      if (rankScope === 'world') return uni.ranks.world;
      if (rankScope === 'country') return uni.ranks.country;
      if (rankScope === 'region') return uni.ranks.region;
    }
    return 999;
  };

  const getRankTitle = () => {
    const scopeText = rankScope === 'world' ? "World" : rankScope === 'country' ? "National" : "Regional";
    const majorText = selectedMajor ? selectedMajor.toUpperCase() : "Overall";
    return `${scopeText} ${majorText} Rank`;
  };

  const toggleSave = (uni) => {
    const isSaved = savedUnis.find((item) => item.id === uni.id);
    if (isSaved) {
      setSavedUnis(savedUnis.filter((item) => item.id !== uni.id));
    } else {
      setSavedUnis([...savedUnis, uni]);
    }
  };

  return (
    <div className="App">
      <nav className="navbar">
        <div className="nav-left">
          <button className="nav-btn profile-btn">👤 Profile</button>
        </div>
        
        <div className="filter-panel">
          <div className="filter-group">
            <label>📊 Scope:</label>
            <select value={rankScope} onChange={(e) => setRankScope(e.target.value)}>
              <option value="world">🌏 World</option>
              <option value="country">🇺🇸 Country</option>
              <option value="region">🏘️ Region</option>
            </select>
          </div>
          <div className="filter-group">
            <label>🎓 Major:</label>
            <select value={selectedMajor || ''} onChange={(e) => setSelectedMajor(e.target.value || null)}>
              <option value="">🏫 Overall</option>
              <option value="cs">💻 CS</option>
              <option value="art">🎨 Art</option>
            </select>
          </div>
        </div>

        <div className="nav-right">
          <button className="nav-btn save-space-btn" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            📂 Saved ({savedUnis.length})
          </button>
        </div>
      </nav>

      <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>My Saved Univs</h2>
          <button className="close-btn" onClick={() => setIsSidebarOpen(false)}>✖</button>
        </div>
        
        <p className="sidebar-info">Current Criteria: <strong>{getRankTitle()}</strong></p>

        <div className="card-list">
          {savedUnis
            .sort((a, b) => getDisplayRank(a) - getDisplayRank(b))
            .map((uni) => (
            <div key={uni.id} className="uni-card">
              <img src={uni.img} alt={uni.name} className="card-img" />
              <div className="card-info">
                <h4>{uni.name}</h4>
                <p className="card-rank">🏆 #{getDisplayRank(uni)} <span className="rank-sub">({getRankTitle()})</span></p>
                
                {/* [NEW] 공식 홈페이지 버튼 (사이드바) */}
                <a href={uni.url} target="_blank" rel="noreferrer" className="website-btn">
                  🌐 Official Website
                </a>
              </div>
              <button className="card-delete" onClick={() => toggleSave(uni)}>🗑️</button>
            </div>
          ))}
        </div>
      </div>

      <Map
        initialViewState={{ longitude: -98.5795, latitude: 39.8283, zoom: 3 }}
        style={{width: "100vw", height: "100vh"}}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        mapboxAccessToken={MAPBOX_TOKEN}
      >
        {initialUniversities.map((uni, index) => (
          <Marker 
            key={index} 
            longitude={uni.lng} 
            latitude={uni.lat}
            anchor="bottom"
            onClick={e => {
              e.originalEvent.stopPropagation();
              setSelectedUni(uni);
            }}
          >
            {/* [NEW] 마커 컨테이너에 마우스 이벤트 추가 */}
            <div 
              className="marker-container"
              onMouseEnter={() => setHoveredUniId(uni.id)} // 마우스 올리면 ID 기억
              onMouseLeave={() => setHoveredUniId(null)}   // 마우스 떼면 망각
              style={{ zIndex: hoveredUniId === uni.id ? 999 : 1 }} // 올렸을 때 맨 앞으로
            >
              
              {/* [NEW] 호버 시 뜨는 동그란 이미지 (평소엔 숨김) */}
              {hoveredUniId === uni.id && (
                <div className="hover-preview">
                  <img src={uni.img} alt="preview" />
                </div>
              )}

              <span className="marker-badge">#{getDisplayRank(uni)}</span>
              <div className="custom-marker">
                 {uni.country === 'USA' ? '🗽' : uni.country === 'KOR' ? '🏯' : '🍁'}
              </div>
            </div>
          </Marker>
        ))}

        {selectedUni && (
          <Popup
            longitude={selectedUni.lng}
            latitude={selectedUni.lat}
            anchor="top"
            onClose={() => setSelectedUni(null)}
          >
            <div className="popup-card">
              <h3>{selectedUni.name}</h3>
              <p>{selectedUni.desc}</p>
              
              <div className="rank-box">
                <small>{getRankTitle()}</small>
                <strong>#{getDisplayRank(selectedUni)}</strong>
              </div>

              {/* [NEW] 팝업창에도 웹사이트 링크 추가 */}
              <a href={selectedUni.url} target="_blank" rel="noreferrer" className="popup-link-btn">
                Visit Website ↗
              </a>

              <button 
                className={`save-btn ${savedUnis.find(item => item.id === selectedUni.id) ? 'saved' : ''}`}
                onClick={() => toggleSave(selectedUni)}
              >
                {savedUnis.find(item => item.id === selectedUni.id) ? '✅ Saved' : '🔖 Save'}
              </button>
            </div>
          </Popup>
        )}
      </Map>
    </div>
  );
}

export default App;