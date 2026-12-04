// Sample pets. Photo values are Wikimedia Commons file names.
const media = (file, w = 960) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${w}`;
const VIDEOS = {
  Dog: "Puppy playing.webm",
  Cat: "Kitten playing - Tokyo - Jan 7 2020.webm",
  Rabbit: "Pet rabbit eating grass.webm"
};
const CARE = {
  Dog: ["Two walks and 45–60 minutes of activity daily", "Brushing two or three times a week", "Annual vet check and monthly parasite prevention", "Patient, reward-based training"],
  Cat: ["Clean litter tray daily", "Scratching post and a high perch", "Daily play sessions", "Annual vet check; keep indoors"],
  Rabbit: ["Unlimited hay and fresh greens", "Large enclosure plus daily free-roam time", "Rabbit-proofed cables and skirting", "Regular nail and dental checks"],
  Bird: ["Roomy cage with varied perches", "Seed-and-pellet mix with fresh vegetables", "Several hours of company each day", "Avoid smoke and non-stick cookware fumes"]
};
// name,type,breed,months,gender,city,energy(1-3),apartment,kids,traits,story,photos
const PETS = [
 ["Buddy","Dog","Golden Retriever",24,"Male","Bengaluru",3,false,true,["Gentle","Playful","People-loving"],"Buddy greets everyone with a toy in his mouth and is happiest near water.",["Golden Retriever 2019.jpg","Golden Retriever 2020 1.jpg","Golden Retriever Carlos (10581910556).jpg"]],
 ["Luna","Cat","Siamese",18,"Female","Mumbai",2,true,true,["Chatty","Curious","Affectionate"],"Luna narrates her day and likes a warm lap in the evening.",["Siamese cat sitting.jpg","Siamese (cat).JPG","Siamese cat.JPG"]],
 ["Max","Dog","Labrador Retriever",48,"Male","Pune",2,false,true,["Loyal","Calm","Food-motivated"],"Max is a settled companion who already knows sit, stay and shake.",["Labrador Retriever portrait.jpg","Black Labrador Retriever portrait.jpg","Labrador Retriever yellow profile.jpg"]],
 ["Daisy","Dog","Beagle",10,"Female","Chennai",3,true,true,["Nosy","Cheerful","Social"],"Daisy follows her nose everywhere and loves puzzle feeders.",["Beagle.jpg","Dog beagle.jpg","Tricolor beagle.JPG"]],
 ["Milo","Cat","Tabby",5,"Male","Delhi",3,true,true,["Bouncy","Bold","Funny"],"Milo is a small whirlwind who sleeps as hard as he plays.",["Tabby cat with blue eyes-3336579.jpg","Brown and White Tabby Cat.jpg","Cat003.jpg"]],
 ["Clover","Rabbit","Holland Lop",14,"Female","Bengaluru",1,true,false,["Quiet","Sweet","Tidy"],"Clover is litter trained and enjoys gentle head rubs.",["Holland lop rabbit.jpg","Grey Holland Lop rabbit.jpg","Holland Lop with Broken Orange Coloring.jpg"]],
 ["Kiwi","Bird","Cockatiel",20,"Male","Hyderabad",2,true,true,["Musical","Clever","Friendly"],"Kiwi whistles back when you whistle first.",["Male Cockatiel.jpg","Cockatiel (1).jpg","Cockatiel (Nymphicus hollandicus).jpg"]],
 ["Biscuit","Dog","Pembroke Welsh Corgi",96,"Female","Mumbai",1,true,true,["Mellow","Wise","Cuddly"],"A senior sweetheart looking for short strolls and a soft bed.",["Pembroke Welsh Corgi.jpg","Welsh Pembroke Corgi.jpg","Pembroke Welsh Corgi in Grass.jpg"]],
 ["Oliver","Cat","Orange Tabby",72,"Male","Pune",1,true,false,["Relaxed","Independent","Dignified"],"Oliver prefers a peaceful home and a sunny windowsill.",["Orange and white tabby cat-Portrait-Hisashi-02.jpg","Red silver tabby cat portrait (flickr 4984831661).jpg"]],
 ["Pepper","Cat","Silver Tabby",30,"Female","Chennai",2,true,true,["Observant","Gentle","Playful"],"Shy for a day, devoted for life.",["Silver Tabby Cat Portrait in Texas.jpg"]]
].map((p, i) => {
  const [name,type,breed,months,gender,city,energy,apartment,kids,traits,story,photos] = p;
  return { id: i + 1, name, type, breed, months, gender, city, energy, apartment, kids, traits, story, photos,
    health: ["Vet-examined and healthy", type === "Bird" ? "Beak, feathers and weight checked" : "Parasite treatment up to date", type === "Rabbit" || type === "Bird" ? "Species-appropriate diet established" : "Spay/neuter assessed by vet"],
    vaccines: type === "Dog" ? ["Rabies", "DHPPi", "Leptospirosis"] : type === "Cat" ? ["Rabies", "FVRCP"] : type === "Rabbit" ? ["Health screening complete (vaccine advice varies by region)"] : ["No routine vaccines required; avian health screening complete"],
    care: CARE[type] };
});
