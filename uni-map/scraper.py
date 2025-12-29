import json
import random

# 1. 크롤링할 데이터 (원래는 requests로 사이트에서 가져와야 함)
# 여기서는 예시로 리스트를 직접 만듭니다.
raw_data = [
    {"name": "UMass Amherst", "country": "USA", "region": "Massachusetts", "lat": 42.3868, "lng": -72.5301, "url": "https://www.umass.edu"},
    {"name": "Seoul Nat'l Univ", "country": "KOR", "region": "Seoul", "lat": 37.4593, "lng": 126.9519, "url": "https://www.snu.ac.kr"},
    {"name": "University of Toronto", "country": "CAN", "region": "Ontario", "lat": 43.6629, "lng": -79.3957, "url": "https://www.utoronto.ca"},
]

university_list = []

print("데이터 수집 시작...")

# 2. 데이터 가공 및 구조 잡기
for index, item in enumerate(raw_data):
    # 실제로는 여기서 rank 사이트의 점수를 가져오는 로직이 들어갑니다.
    # 예: rank = soup.select_one('.ranking-score').text
    
    uni_obj = {
        "id": index + 1,
        "name": item["name"],
        "lat": item["lat"],
        "lng": item["lng"],
        "desc": f"Top University in {item['country']}",
        "country": item["country"],
        "region": item["region"],
        "url": item["url"],
        "img": "https://via.placeholder.com/300", # 임시 이미지
        
        # 3. 순위 데이터 구조화 (리액트 앱이 좋아하는 모양으로)
        "ranks": {
            "world": random.randint(1, 200),  # 랜덤 예시
            "country": random.randint(1, 50),
            "region": random.randint(1, 10),
            "major_world": {
                "cs": random.randint(1, 100),
                "art": random.randint(1, 100)
            },
            "major_country": {
                "cs": random.randint(1, 50),
                "art": random.randint(1, 50)
            }
        }
    }
    university_list.append(uni_obj)

# 4. JSON 파일로 저장 (리액트가 읽을 수 있게!)
file_path = "./src/data/universities.json"  # 리액트 src 폴더 안으로 바로 저장
with open(file_path, "w", encoding="utf-8") as f:
    json.dump(university_list, f, indent=2, ensure_ascii=False)

print(f"완료! {len(university_list)}개의 대학 정보가 {file_path}에 저장되었습니다.")