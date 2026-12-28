// Ever Wider: the big book of stories. Written in shorthand and unpacked into SITES, EVENTS and TRIALS at the bottom.
// A line is: name ~ [picture ~] text ~ option|effect|calling ~ option|effect|calling ...
// Effects: f food, g goods, l lore, w might, r reveal, c free spaces, b free buildings, m friendship with all, v movement, s sight,
// h hurts whoever found it, k a discovery, +way or +war a new party, #hill15 fights 15% better there, !gY1 for good.
// 60?A:B is a gamble (60% for A, else B). F4:A is a fight against strength 4 for A.

// Meetings and oddities: they happen once and leave no name on the map.
const MEET = [`
The Goat on the Roof~There is one hut here, abandoned, and one goat, on top of it, in charge.~Bring the goat home|f5|g~Take the hut apart, politely|g5|m
The Boy With One Shoe~He will not say where the other shoe is. He will say, at length, where the fish are.~Follow him to the fish|f6|g~Make him a shoe|g-2 l7|m
The Stuck Elk~Its antlers are wedged in a fork of oak. It has been thinking about this for some time.~Free it|l5|l~Do not free it|f7|w
Two Old Women and a Rope~They are pulling on opposite ends of it. They have been at this since they were girls.~Join the left side|w1|w~Join the right side|w1|w~Ask what the rope is for|l5|l
The Warm Rock~It has been in the sun all day and seven snakes know it.~Wait for dusk, then sit|l4|l~Seven snakes is seven dinners|60?f9:h1|w
A Very Good Stick~{who} has found a very good stick. Everyone agrees. There is a silence.~Make it a digging stick|f5|g~Make it a spear|w1|w~Make it a flute|l5|l
The Crow Who Trades~It drops a shiny pebble at your feet, steps back, and looks at your lunch.~Trade lunch|f-2 g8|t~Ask to see the rest|60?g9:f-2|t
The Hollow Log~Something inside is snoring.~Knock|50?f10:h1|w~Block both ends and listen|l4|l~Leave a nut|l3 g2|g
The Lost Child~She is about five, and she is not lost. She has been watching you be lost.~Ask her the way|r3|t~Share your supper|f-2 l6|l
The Bee Line~A line of bees goes straight as a string into the rocks, and comes back heavier.~Follow it|f6|g~Mark where it crosses the stream|r2 l2|t
The Quarrelling Magpies~They are arguing over a bone needle, finely made. Neither of them sews.~Take the needle|g5|m~Settle the argument|l5|l
The Snowmelt Pool~There are fish in it, stranded, with a fortnight to live and no idea.~Scoop them out|f7|g~Dig them a channel|l3 f3|m
The Man Who Counts~He has one pebble for every day since his fire went out. It is a large pile.~Give him an ember|l5|l~Give him a job|g5|m
The Bent Birch~Someone tied this tree in a knot when it was young. It has grown up around the idea.~Learn the knot|g5|m~Look where it points|r3|t
The Clay Bank~The river has cut a clean slice through grey clay. It takes a thumbprint like a promise.~Dig a basketful|g6|m~Everyone leaves a thumbprint|l5|l
The Sleeping Hunter~He is asleep against his own kill, smiling. He is not from any fire you know.~Guard him till he wakes|l3 w1|w~Take a leg and tiptoe|f7|w
Mushrooms, in a Ring~Eleven of them, exactly spaced. {who} says that nobody should step inside. Nobody knows how {who} knows.~Step inside|50?l11:h1|l~Pick from the outside|f5|g
The Echo~It answers a moment too late, and it gets one word wrong.~Shout until it gets it right|l5|l~Shout for others to hear|r3|t
Beaver Trouble~The stream you followed here has become a lake. Its owners are looking at you over the dam.~Study the dam|g3 l3|m~Take the lodge apart|g6|m~Fish in their lake|f5|g
The Windfall~One storm, forty trees, all lying the same way like combed hair.~Haul the best ones home|g6|m~Plant in the new light|c1|g
The Orphan Pup~It has decided, without consulting anyone, that it is yours.~Agree|s1|w~Find its mother|l5|l
The Red Berries~The birds will not touch them. {who} has already touched them.~Boil them for dye|g5|m~Boil them for soup|40?f10:h1|g
An Unfinished Raft~Four logs lashed, two loose, and a cold supper. Whoever was building it saw something and left.~Finish it|g5|m~Find out what they saw|60?r5:h1|t
The Shell Path~White shells, laid end to end, leading away from the water and up the hill.~Follow them|r3|t~Collect them as you go|g6|t
The Standing Heron~It has not moved since morning. Neither has the old man beside it. It is not clear which is teaching the other.~Stand with them|l5|l~Fish next to them|f5|g
The Buried Cache~A flat stone, and beneath it somebody's whole winter, wrapped in bark.~Take half|f6|g~Take none, and add a little|f-2 l7|l~Take all of it|f10 m-1|w
The Singing Ice~The pond is freezing, and it sings one long note as it closes.~Learn the note|l5|l~Cut blocks for the meat pit|f5|g
The Footrace~Two boys from another fire have drawn a line in the dirt, and one of them is grinning.~Race them|60?w2:f-2|w~Bet on them|60?g9:g-3|t~Teach them your game|l4|l
The Swan's Nest~One swan. It is quite enough.~Eggs are eggs|55?f9:h1|w~Take the fallen feathers|g5|m
The Flat Stone~Someone has scratched a grid on it and left pebbles in the squares. It is your move, apparently.~Move a pebble|l5|l~Take the pebbles for slings|w1|w
The Bear's Larder~A shallow grave with a whole deer in it. The bear is away. It has not gone far.~Be quick|60?f11:h1|w~Be sensible|l3 r1|l
The Lightning Tree~Split to the root, still smoking, and warm as a kitchen inside.~Carry the fire home|g4 l2|m~Sleep in it for luck|55?l10:h1|l
A Trail of Feathers~They are all from different birds, and they have been placed.~Follow them|r3|t~Make a cloak|g5|m
The Woman Who Will Not Stop Talking~She has been alone since the thaw. She has a great deal saved up.~Listen to all of it|l7|l~Walk her to the next fire|r2 m1|t
The Fallen Nest~Four chicks, very loud. The mother is louder.~Put it back|l4|l~Raise them|f5|g
Tar Between the Stones~Black, sticky, and it has already kept one of your sandals.~Seal the baskets with it|g6|m~Smear the spear bindings|w1 g2|w
The Good Cave, Already Taken~A family of bats has the good end. They were here first and there are nine thousand of them.~Dig out the floor for the garden|f6|g~Sit through the evening flight|l5|l
The Skinny Dog~It walks thirty paces ahead of you, stops, looks back, and sighs.~Follow it|60?f8 r1:r1|t~Feed it|f-1 s1|g
The Sound Under the Hill~If you lie down, you can hear water moving, a long way below, in no hurry.~Dig for it|c1|g~Fall asleep listening|l5|l
The Contest of Liars~Three strangers round a fire. The best lie so far involves a duck.~Tell a better one|60?g8 l2:l2|t~Tell the truth, straight-faced|l6|l
The Smooth Hole~Somebody drilled clean through this axe head, and then lost it, and must have been furious.~Copy the trick|g5|m~Use the axe|w1|w
The Deer That Stared~It looks at {who}. {who} looks at it. Something is agreed, and nobody can say what.~Lower the spear|l6|l~Do not lower the spear|f7|w
The Frost Flowers~They grow out of dead stems before dawn, and they are gone before you finish pointing.~Draw one in the ash|l5|l~Note which plants do it|f3 l2|g
The Wrong Smoke~Somebody has built a fire of green wood on purpose. It is a very rude word in most valleys.~Answer in kind|w1 m-1|w~Go and ask what is wrong|m1 l2|t
The Turtle Procession~Dozens of them, crossing from one pond to another, in what they consider a stampede.~Help the small ones over|l5|l~Soup|f7|g
The Boulder With a Lid~It takes all of you to shift the top. Inside is rainwater, and a comb.~Keep the comb|g5|m~Drink, and put the lid back|l5|l
The Hermit's Cabbages~He has bred a better leaf. He will not give you the seed. He will let you admire it.~Admire it, thoroughly|50?c2:l3|g~Trade him some company|l5|l
The Rolling Fog~It comes in at the height of a man's knee, and for an hour everybody is wading.~Walk on through it|55?r5:h1|t~Tell stories until it lifts|l5|l
A Fence Around Nothing~Good posts, tight weave, and in the middle, grass. The gate is latched.~Take the fence|g6|m~Sit in the middle for a while|l6|l
The Two Trails~One is wide and muddy. One is narrow, and has a flower on it.~The wide one|f5|g~The narrow one|55?l10:h1|l
The Loud Frogs~They stop, all at once, every time {who} sneezes.~Use them as a night watch|w1|w~Use them as dinner|f6|g
The Bride's Procession~Forty strangers with ribbons in their hair, and they insist.~Dance|m1 l2|t~Carry something heavy|g4 m1|m
The Overturned Canoe~Dry underneath, and there is a baby asleep in it. The mother comes up the bank with a spear and wet hair.~Put your hands where she can see them|l4 m1|t~Hold the canoe while she loads|g5|m
Honey in the Rock~The combs hang where only a rope could reach. There is a rope. It is quite old.~Trust the rope|60?f10:h1|g~Bring a better rope tomorrow|f5|m
The Painted Stag~Someone caught it, painted its antlers red, and let it go again.~Follow it to whoever did that|r3|t~Paint one of your own|l5|l
The Silent Forest~No birds. No wind. Everyone starts whispering, and then stops doing even that.~Go in|50?l11:h1|l~Go round|r2 f2|t
The Potter's Mistake~A heap of broken bowls, each a little less broken than the last. The top one is nearly right.~Finish the thought|g6|m~Find the potter|l4 r1|t
The River Changed Its Mind~Yesterday's bank is an island now, with one very surprised rabbit on it.~Rescue the rabbit|l5|l~Rescue the rabbit, for supper|f5|w~Claim the old riverbed|c1|g
The Tooth~It is as long as your arm. Nothing you know of has a mouth to put it in.~Wear it|w1|w~Try to imagine the mouth|l5|l
The Fish Weir~Woven stakes across the stream, neat as a basket, and nobody about.~Take today's catch|f6|g~Learn the weave|g4 l1|m
The Old Dog's Grave~A small cairn with a chewed bone on top. It has been tended for years.~Add a stone|l5|l~Wait to meet whoever comes|m1 l1|t
The Grass Fire~It crossed the valley last night. Now everything smells of bread, and the shoots are already up.~Hunt along the edge|f7|w~Plant in the ash|c1|g
Pebbles in the Mouth~A girl on a rock is shouting at the waterfall with her cheeks full of stones. She says it helps.~Try it|l5|l~Offer her a place at your fire|60?+way:l3|t
The Bones of the Feast~A hundred people ate here once, all at the same time. You try to picture a hundred people.~Count the hearths|l6|l~Dig for what they dropped|g5|m
The Leaning Stranger~He has been holding this tree up all day, he says. He would be grateful for a short break.~Take a turn|l6|l~Let go of the tree|60?g6:h1|w
Wild Onions~A whole hillside. You can smell your future from here.~Dig them up|f6|g~Dig up half, and come back every year|f3 l3|g
The Otter's Slide~A muddy chute, well polished. The otters are waiting to see what you will do.~Slide|l6|l~Set a snare|g5|w
The Dropped Bundle~Good hides, tied with a stranger's knot. There are fresh tracks, and they are running.~Follow, and give it back|m1 l2|t~Finders|g7|w
The Weather Sister~She points at a clear sky and tells you to be under a roof by dark. She has never been wrong, and is tired of it.~Believe her|f3 l3|g~Laugh|50?f6:h1|w
The Long Whistle~From ridge to ridge, a man is having a conversation with somebody a day's walk away. It is about sheep.~Learn to whistle|r2 l3|t~Ask who is on the other end|r3|t
The Upside-Down Tree~Roots in the air, held up by its own branches. The storm that did it had a sense of humour.~Shelter for the night|f3 g3|g~Cut the root wood for bowls|g6|m
The Trapped Fox~It has stopped struggling, and is watching you with professional interest.~Open the snare|l5|l~Take the pelt|g5|w~Reset the snare better|f5|m
The Children's Village~Tiny huts, tiny hearths, one tiny law scratched on a stone: no biting.~Obey the law|l6|l~Leave them a real pot|g-2 m2|t
The Hot Stones~Steam comes up between the rocks. Somebody has left a pot here, and it is nearly done.~Wait for the cook|m1 f2|t~Lift the lid|f6|g
The Fallen Star, Probably~A burnt hole, still ticking as it cools. The oldest of you says to leave it be. The youngest is already in it.~Dig|55?g10:h1|m~Watch it cool|l5|l
`, `
The Tax Collector's Donkey~The donkey is here. The saddlebags are here. The tax collector is up a tree, and would rather not discuss it.~Help him down|g3 m1|t~Lead the donkey away|g7 m-1|w
A Dispute About a Well~Two villages, one well, and a bucket that has been stolen forty times in both directions.~Dig a second well|g-2 c1 l2|m~Take the bucket|g5|w~Marry somebody to somebody|m1|t
The Bronze Dog~A casting of a dog, life size, one ear missing, buried up to the collar. Someone loved this dog.~Set it upright|l5|l~Melt it|g7|m
The Scribe Who Cannot Read~He copies beautifully. He has never known what any of it says. He asks you not to tell.~Teach him|l6|l~Hire him to copy|g5|m
The Bitter Lake~Birds land on it and look disappointed.~Boil it for salt|g6|t~Bathe in it|55?l9:h1|l
The Runaway Bull~It has been sold three times this month and has attended none of the deliveries.~Catch it|60?f11:h1|w~Open a gate and be patient|f5|g
The Kiln at Midnight~Four sisters firing a thousand cups for a wedding tomorrow. They are at six hundred.~Stoke|g5 l1|m~Sing to keep them awake|l5|l
The Oracle's Day Off~The cave is shut. The oracle is outside in a hat, picking beans.~Pick beans with her|l7|l~Buy the beans|f6|g
The Straight Line~Someone has ploughed one furrow, dead straight, for two days' walk, and then gone home.~Follow the line|r3|t~Sow it|f6|g
The Champion~A very large man in the road challenges all comers. He looks as if he hopes nobody will.~Fight him|60?w3:h1|w~Offer him breakfast|f-1 w2|t
The Broken Chariot~One wheel is still turning. There are rings on the reins, and no driver.~Salvage the bronze|g6|m~Find the driver|60?m1 g4:h1|t
The Grain Ship Upriver~It is a very large boat in a very small river. The captain is reading the same map again, more slowly.~Dig them out|g-1 f8|m~Buy what will not fit|f6|t
The Potters' Cemetery~Every grave has a jar on it, and every jar is a little portrait.~Learn the glaze|g5|m~Learn the names|l5|l
The Wall That Hums~A thousand bees moved in between the bricks. The garrison has moved out.~Harvest the wall|f6|g~Man the wall anyway|w2|w
The Goddess of This Particular Bridge~She is small, and carved, and she wants a toll. Everybody pays.~Pay|g-2 l8|l~Pay double|g-4 m1 l5|t~Climb across underneath|55?r4:h1|w
Olives, Unattended~Four hundred trees and one ladder. The owner has gone to court about the ladder.~Pick while they argue|f6|g~Settle the case|l4 m1|l
The Lead Tablets~Folded, nailed shut, and dropped down a well. Each one is a curse, and most are about parking carts.~Read them all|l6|l~Sell the lead|g5|t
The Whispering Barley~When the wind is right you can hear gossip from the next town. It is quite good gossip.~Listen|r2 l3|t~Harvest it|f6|g
The Traveller With a Bear~The bear dances. The traveller explains that it was the bear's idea.~Pay for the show|g-1 l6|l~Ask the bear to stay|w2|w
A Door in the Hillside~Good hinges, no handle, and from the other side the sound of somebody else also pushing.~Push harder|50?g11:h1|m~Pull|l5|l
The Dye Works~The stream runs purple on market days. Downstream they have purple sheep, and are charging extra.~Learn the shellfish trick|g6|m~Buy a purple sheep|f3 g3|t
The King's Double~He was hired to be mistaken for somebody else. Now the king is dead, and nobody has told him to stop.~Take him in|l3 w2|w~Tell him to stop|l6|l
The Lost Festival~The bunting is up, the oxen are garlanded, and nobody can remember what it is for.~Make something up|l5 m1|l~Eat first|f6|g
The Tin Peddler~He has walked from a country where the sun does not set, he says, and he has blisters shaped like proof.~Buy his tin|g6|t~Buy his route|r4|t
The Wrestling Priests~Doctrine is settled on the mat here. The current theology is mostly elbows.~Enter|55?l8 w1:h1|w~Take notes|l5|l
The Sleeping Sentry~Behind him is a gate. Behind the gate is a town that thinks it is guarded.~Wake him gently|m1|t~Take his place until dawn|w2|w~Take his spear|w1 g3|w
The Bee-Eaters~Green and gold birds in a mud bank, one per hole, like a very loud pigeon rack.~Copy it for the granary|f5|m~Paint them on a pot|g5|m
A Letter for Somebody Else~It has passed through nine hands, and each has added a line at the bottom.~Add a line, pass it on|m1 l2|t~Open the original|l6|l
The Ox Who Knows the Way~The cart has no driver. It has been delivering onions, correctly, for a month.~Follow it round|r3|t~Hire the ox|f6|g
The Mirror Seller~Polished bronze. {who} looks in one for some time and then asks who that is.~Buy one for the temple|l5|l~Buy ten to signal with|w2|w
The Flooded Mine~Good ore, forty steps down, under thirty steps of water.~Bail|55?g11:g2|m~Dive|50?g12:h1|w~Sell it to someone optimistic|g5 m-1|t
The Shepherd's Calendar~Three hundred and sixty-five notches on a staff, and then a small extra one with a question mark.~Work out the extra one|l6|l~Use it for lambing|f5|g
The Reluctant Bride~She is sitting on the milestone in a very expensive dress, sharpening a knife.~Ask if she needs a job|60?+war:w2|w~Take her home the long way|m1 l2|t
The Beacon~A tower of dry wood on the ridge. The keeper has waited thirty years to light it, and asks if you are an invasion.~Say no|r2 l3|t~Say yes|w2 m-1|w
The Temple Cats~There are ninety of them. They have a treasury.~Leave fish|f-1 l7|l~Borrow twelve for the granary|f6|g
The Unpaid Masons~They stopped building at noon on the day the money stopped. One of them still has a brick in the air.~Hire them|b1 g-2|m~Pay what they are owed|g-4 m2|t
The Copper Beach~Green pebbles, green sand, and a green old man who says that it washes off eventually.~Gather the pebbles|g6|m~Ask him where it comes from|r3|t
The Merchant's Funeral~He is being buried with everything he owned, and his creditors are standing quite close.~Pay your respects|l5|l~Make an offer for the boat|g6|t
The Salt Road Ghost~A lantern, walking, at head height. Traders say it is a customs officer.~Declare everything|l6|l~Follow the lantern|50?g10:h1|t
The Walled Garden~The wall is twice your height, and a fig tree is making a break for it.~Boost {who} over|60?f9:h1|w~Knock at the gate|f4 m1|t
The Counting Song~Children skip to a rhyme about nine kings. You recognise the last three. The next verse has a gap.~Learn it all|l5|l~Suggest a name for the gap|w1 l3|w
The Two-Headed Calf~Both heads are fine. One of them does not like you.~Show it at the fair|g6|t~Let it graze|l5|l
The Reed Boat Regatta~A race between eleven villages. There are no rules, and there is one rock.~Enter|55?g9:g-2|t~Bet on the rock|g5|t~Sell lunch|g5|m
The Forgotten Garrison~Six old soldiers are still guarding a border that moved in their grandfathers' time.~Relieve them of duty|l3 m1|l~Give them a new border|w2|w
The Well of Names~People whisper a name into it when a child is born. If you lean over, it murmurs.~Listen for your own|l6|l~Add a name|l4 f1|l
A Hoard of Buttons~Bone, shell, amber, thousands of them, sorted by colour. Somebody was very happy here.~Trade them|g6|t~Leave them sorted|l5|l
The Mud Brick Library~The rain got in. The walls are slumping, and so are the shelves, and so is the librarian.~Carry out the tablets|l6|l~Mend the roof|g-1 l8|m
Smoke Without Fire~A man is selling smoke, in jars. The queue is out of the door.~Buy a jar|50?l10:g-2|l~Go into business|g6|t
The Ambush That Was Not~They leap out. They look at you. They apologise. It was supposed to be somebody else.~Laugh it off|m1|t~Ask who|w1 r2|w~Take their weapons, for the trouble|w2|w
The Vineyard in Winter~The vines are bundled in straw like rows of small, drunk scarecrows.~Learn the bundling|f5|g~Ask about last year's|l4 f1|l
The Lyre in the Tree~The wind plays it. It has been working on the same tune for years, and it is getting somewhere.~Write it down|l5|l~Sell it|g5|t
The Standing Army~That is what the sculptor calls it. Four hundred clay soldiers and he has started on the horses.~Order some|g-3 w4|w~Learn his moulds|g6|m
The Physician's Garden~Everything in it is either medicine or poison. She says that it is the same shelf.~Take cuttings|f3 l3|g~Learn the shelf|l6|l
The Dry Canal~It was dug perfectly, over twenty years, uphill.~Fix the slope|c1|m~Use it as a road|r3|t
The Lost Shipment~Sixty jars, sealed, standing in a field in rows as if waiting for a cart.~Open one|55?g10:l2|t~Return them all|m1 l2|t
The Dancing Floor~A circle of packed earth, swept, with a single line of footprints that never leaves it.~Dance the line|l6|l~Drill on it|w2|w
The Mule With Opinions~It will not cross here. It has never been wrong, says its owner, and has never been popular.~Trust the mule|r2 l2|t~Cross|55?g8:h1|w
The Exiled Cook~He put one herb in one soup. He still maintains that he was right.~Taste the soup|55?f10:h1|g~Hire him|f5 l1|g
The Broken Oath Stone~It has split clean across. Nobody will admit to anything.~Swear on both halves|w2|w~Carve a new one|l5|l
The Night Market~It opens when the moon is down. You may not ask what anything is until you have bought it.~Buy the heavy one|55?g10:g-2|t~Buy the one that is moving|50?f11:h1|g~Only look|l5|l
The Swineherd Prince~He gave up a throne for this, he says, and gestures at a great many pigs. He seems fine.~Ask for advice|l5|l~Ask for a pig|f6|g
The Archers' Tree~More arrow than tree. The nearest one to the middle has a ribbon on it.~Take a shot|60?w3:l1|w~Collect the arrows|w1 g3|w
The Census Taker~She is counting everybody. She has reached you. She has been at it for eleven years and has just lost count.~Help her start again|l6|l~Give her a number, any number|g5|t
The Hired Mourners~They are very good. They are weeping for a man who is, he admits, only thinking about it.~Join in|l5|l~Cheer him up|f-1 m1 l2|t
The Fallen Obelisk~It cracked while they were raising it. They wrote a poem on the back about whose fault it was.~Read the poem|l5|l~Quarry it|g6|m
The Frontier Bathhouse~Three pools, two nations, no clothes. More treaties have been agreed here than in either capital.~Get in|m1 l1|t~Copy the heating|g5|m
The Mosquito King~That is what they call this marsh. You have been here an hour and would like to abdicate.~Drain a corner of it|c1|g~Press on through|50?r6:h1|t
The Grandmother's Loom~The cloth is a map, if you stand back. She has never travelled. She listens to people.~Trade for a copy|r4|t~Learn the weave|g5|m
The Blind Judge~She settles cases by the sound of the feet. Both parties are walking up and down.~Bring her a hard one|l6|l~Walk up and down|50?m2:g-2|t
The Last Aurochs~It is the size of a shed. It is eating somebody's washing.~Hunt it|50?f13:h1|w~Drive it back to the woods|l5|l
The Hanging Bells~Forty of them, on one rope, across the pass. Nobody can come through quietly, including you.~Leave them hanging|w2|w~Ask what each one is for|l5|l
The Baker's Riot~The price went up by one bun. There are barricades.~Bake|f-2 m2|g~Restore order|w2|w
The Old General's Orchard~He plants one tree for each battle. He does not say whether for the ones he won.~Help with the pruning|l3 f2|g~Ask how he won|w2|w
The Stargazer's Ditch~He fell into it while looking up, and has decided that the view is better from here.~Get in the ditch|l6|l~Help him out|g2 l3|m
The Cheese Cave~It has been in there for nine years. It has started to develop a personality.~Eat it|60?f9:h1|g~Bring some home, at arm's length|f5|t
`, `
The Knight With No Horse~He says that the horse resigned.~Lend him one|g-2 w4|w~Ask the horse's side|l6|l
The Bishop's Bees~They are excommunicated, technically. The honey is unaffected.~Buy the honey|f6|t~Appeal on their behalf|l6|l
A Trial of a Pig~The pig is accused of theft. It has a lawyer. The lawyer is quite good.~Testify for the pig|l6|l~Buy the pig before the verdict|f6|t
The Mill That Grinds Nothing~It turns all night with no grain in it. The miller says it helps him to think.~Give it grain|f6|g~Think with him|l5|l
The Three Pretenders~All three claim to be the lost heir. They have become friends, and rehearse together.~Back the tall one|50?w6:g-2|w~Hire them as players|l5|l~Send them to a rival|m-1 w4|w
The Wandering Bell~Cast for a cathedral that was never built. Eight men have been carrying it for a generation, looking for somewhere to put it.~Offer a hill|g-2 l9|l~Offer to melt it|g7|m
The Alchemist's Bill~He has turned a great deal of gold into lead. He is sure that it is reversible.~Fund him|40?g14:g-3|m~Read his notes|l6|l
The Bridge of Two Tolls~One toll to go on, one to get off. There is a small, angry community living in the middle.~Pay for everybody|g-3 m2|t~Remove a toll|w3|w~Trade with the middle|g6|t
The Falconer's Mistake~It was supposed to come back with a rabbit. It has come back with a hat, and the hat has a crown on it.~Return the hat|m1 g3|t~Keep the hat|w3|w
The Hermit on the Pillar~He has been up there for thirty years to get away from people. There are four hundred pilgrims.~Shout a question|l6|l~Sell the pilgrims soup|g6|t
The Buried Bell Tower~You are standing on a roof. Below you is a town, full of sand up to the weathercock.~Dig down to the nave|55?l11:h1|l~Take the bronze weathercock|g5|m
The Plough That Struck Silver~The farmer has asked you, very quietly, what he should do about it.~Tell him to dig|g6|m~Tell him to dig somewhere else|g8 m-1|w~Tell him the law|l5|l
The Duel at Dawn~It is noon. They are both still being polite about who should go first.~Go first|60?w5:h1|w~Make them breakfast|m1 l1|t
The Leper King's Garden~He built it behind high walls, so that nobody should be frightened. Nobody has ever seen roses like them.~Knock|l7|l~Send him a gardener|g-1 m1 l2|t
The Stolen Relic~It is a toe. Two abbeys claim it. There are now, between them, three of it.~Return one|m1 l2|t~Open a third abbey|g-2 l9|l~Count toes|l5|l
The Winter Fair~It is held on the river, on the ice, and everybody is pretending not to hear the creaking.~Set up a stall|60?g10:g-2|t~Sell planks|g6|m
The Charcoal Burners~They live in the woods, they speak to nobody, and they know everything.~Buy charcoal|g5|m~Buy everything|r3 l2|t
The Lady in the Tower~She is not a prisoner. She has a telescope, a cat, and no wish to be interrupted.~Interrupt|50?l11:l1|l~Leave books at the door|g-1 l7|l
The Peasant Army~Six hundred people with farm tools, marching on the capital. When asked which capital, there is a discussion.~Hear their grievances|f-2 m1 l3|g~Give them pay and pikes|g-3 w6|w
The Drowned Bells~On still evenings you can hear them under the lake. The priest says matins. The lake answers.~Row out|55?l10:h1|l~Fish|f6|g
A Cathedral, Slightly Leaning~The architect stands beside it with his head on one side, and invites you to do the same.~Prop it|g-2 l8|m~Charge admission|g6|t
The Tax Revolt~They have paid in full, in eels. The hall is ankle deep.~Accept the eels|f7|g~Lower the tax|m2|t
The Black Horse~No saddle, no owner, and it has been standing at this crossroads through three winters.~Mount|50?v1:h1|w~Leave oats|l5|l
The Forger's Confession~Every charter in the county is his. He is dying, and would like to explain about the ones that matter.~Listen|l7|l~Commission one last charter|c1|g
The Minstrel's Debt~He owes money in five towns, and has written a very funny song about each.~Pay it|g-2 l8|l~Send him to a rival|m-1 g5|w
The Goose Fair~Nine thousand geese on one road, shod in tar and sand for the journey.~Buy a hundred|f7|g~Follow the road they came by|r3|t
The Quiet Monastery~They have not spoken in a century. There is a noticeboard, and it is vicious.~Read the noticeboard|l6|l~Buy their beer|f3 g3|t
The Siege Nobody Lifted~The besiegers have planted gardens. The besieged send down recipes. There is a wedding on Saturday.~Declare it over|m1 l2|t~Recruit both sides|w4|w~Attend the wedding|f5|g
The Iron Tree~A smith's apprentice has been making one leaf a day. The master pretends that he has not noticed.~Give him iron|g-1 l7|m~Give him a job|g6|m
The Old Queen's Barge~Moored, mossy, and still fully staffed. They ask if there is any news.~Tell them gently|l6|l~Take on the crew|w3|w
Wolves in the Suburbs~They walk down the main street at dusk in single file, like aldermen.~Hunt them|60?w3 g5:h1|w~Hang lamps|l5|l
The Lost Tapestry~Seventy paces of embroidered battle, being used to cover turnips. You appear in the last panel, not doing well.~Buy it|g-2 l8|l~Have the ending altered|w3|w
The Ferry of the Dead~Only coffins, the ferryman says, and then he looks at the weather, and at you, and shrugs.~Get in|50?r7:h1|t~Pay for somebody else's crossing|g-1 l7|l
The Clockmaker's Village~Every house has one, and none agrees. The inhabitants consider this a matter of private conscience.~Set them all right|l5|m~Buy the one that runs backwards|50?l10:g-1|l
The Deserters~Eleven of them, very young, hiding in a barn and trying to breathe quietly.~Send them home|m1 l2|l~Give them a better captain|w4|w
The Salt Tax Smugglers~They have a tunnel, a choir to cover the noise, and a surprisingly good choirmaster.~Look the other way|g6|t~Close the tunnel|w2 g2|w~Join the choir|l5|l
The Vanishing Village~Everybody left at once, twenty years ago. The table is laid. The soup has gone.~Move people in|c2|g~Find out why|50?l12:h1|l
A Very Small Castle~It comes up to your knee. The lord, who is six, demands to know your business.~Swear fealty|l6|l~Offer an alliance|m1 l1|t~Lay siege|w2|w
The Wine-Dark Cellar~The abbey fell down, and the cellar did not notice.~Inventory|g6|t~Inventory, thoroughly|50?f11:h1|g
The Mapmaker's Lie~He put in one town that does not exist, to catch copyists. Sixty people now live there.~Visit|r3 l2|t~Charter it|c1|g
The Quarry Choir~The stonecutters sing so that nobody is ever under a falling block. When the song stops, everybody runs.~Learn the song|g3 l3|m~Buy the stone|g6|m
The Pretender's Dog~He is gone, but the dog still sits up when anyone says "your majesty."~Say it|l5|l~Take the dog to court|w2 l2|w
The Snowbound Embassy~Two ambassadors, one hut, three weeks. They came to declare war. They have since invented a card game.~Learn the game|m1 l2|t~Dig them out|m1 g2|m
The Plague Doctor's Hat~The mask is on a fence post. The doctor is in the field, planting beans, and does not wish to be a doctor today.~Plant beans|f5 l1|g~Ask what works|l7|l
The Hill That Was a Giant~The farmers plough around the knees. It is considered rude to mention it.~Plough around the knees|f6|g~Mention it|50?l11:h1|l
A Ship in a Forest~It is a good ship, half built, a hundred miles from any sea. The builder says that the sea will come round.~Buy the ship|g6|m~Help with the mast|l6|l
The Rival's Portrait~It shows your ruler as a goose. It is a very good likeness.~Hang it in the hall|l5 m1|l~Commission a reply|g-1 w4|w
The Wandering Judge~His court is a cart. His jury is whoever is about. You are about.~Serve|l6|l~Bring a case|55?c2:g-2|t
The Truffle War~Two dukes, one pig.~Buy the pig|f5 g2|t~Side with the pig|l5|l~Side with a duke|w3 m-1|w
The Leaning Shepherdess~She has defended this pass alone, with a sling, against two armies who were too embarrassed to mention it.~Make her a captain|w4|w~Bring her a chair|l5|l
The Frozen Waterfall~There is somebody behind it, waving. No, it is you.~Climb it|50?r7:h1|t~Wave back|l5|l
The Ransom~They have captured a baron, and nobody will pay. The kidnappers are asking whether you want him.~Pay a little|g-2 m2|t~Take him for nothing|w3|w~Decline|l5|l
The Hundred-Year Oak~It is a tavern. The bar is around the trunk, and the squirrels run a tab.~Settle the squirrels' tab|g-1 l7|l~Hear the news|r3|t
The Reeve's Accounts~Every loaf for ninety years, in tiny writing, and in the margin beside one harvest: danced.~Copy the method|f5|g~Copy the margin|l5|l
The Mercenaries' Picnic~The company is between wars. They have a checked cloth, and too many knives for the cheese.~Hire them|g-4 w8|w~Bring dessert|f-1 m1 l2|t
The Saint's Well~It cures everything except whatever you have, the locals admit, but it does taste nice.~Drink|55?l9:l2|l~Bottle it|g6|t
The Bear in the Belfry~It went up for the honey. Nobody has rung for mass since Tuesday.~Go up|50?f8 w3:h1|w~Ring from below|l5|l
The Kite Maker~She flies them from the walls at night with lamps on. Three neighbouring kingdoms have reported a dragon.~Order a bigger dragon|w4|w~Learn the frames|l3 g3|m
A Field of Umbrellas~That is what they look like. They are shields, and there is a sleeping host underneath, waiting for the rain to stop.~Back away|r2 l3|t~Wait under one|50?w6:h1|w
The Miller's Three Sons~One got the mill, one got the donkey. The third one is having a serious talk with a cat.~Bet on the third|55?g11:l1|t~Buy the mill|b1|m
The Weathered Gallows~Nobody has used it in years. A family of owls has, and there are flowers up the posts.~Take it down|g3 l3|m~Leave it to the owls|l5|l
The Paper Mill~They have worked out how to make it from rags. The whole town is cheerful, and slightly underdressed.~Learn how|l7|l~Sell them rags|g6|t
The Astrologer's Apology~He predicted the end of the world for last Thursday. He has made cakes.~Accept a cake|f3 l3|g~Ask about next Thursday|50?l11:l1|l
The King Under the Hill~He will wake when he is needed, says the sign. Below it, somebody has added: not before ten.~Whisper that it is time|40?w9:l2|w~Let him sleep|l5|l
The Beggars' Guild~They have a hall, a pension, and better intelligence than the crown.~Pay dues|g-2 r4 l3|t~Ask for the minutes|l6|l
The Glassblower's Lungs~He has three breaths left in him today, he says, and he would like to use them well.~A window|l6|l~Bottles|g6|m
The Ice Road~Open for nine days a year. The first cart of the season is already on it, and everyone is watching the cart.~Send wagons|60?g11:g-2|t~Send one person, lightly|r3|t
The Runaway Novice~She climbed the wall with a sack of the abbey's books. Now she has read them, and would like the next ones.~Fund her|g-1 l8|l~Hire her|60?+way:l4|t
The Boundary Dispute~It is about the width of a sheep. It has cost two hundred years, and both of the sheep.~Measure it|l5|l~Give each a sheep|f-1 m1|g~Take the strip yourself|c1 m-1|w
The Halfway Inn~It says that on the sign. It does not say halfway to what. The guests have been arguing since supper.~Stay up arguing|l6|l~Buy a round|g-1 m1 r2|t
The Painted Army~From here it is ten thousand men. From close up, it is canvas, and one nervous artist.~Hire the artist|g-1 w5|w~Buy the canvas|g6|m
The Unsold Dragon~A pedlar has a crate with holes in it. He would very much like to not own it by nightfall.~Buy it|45?w8:h1|w~Look through a hole|l6|l
The Man Who Sold the Bridge~He has sold it to six people. They have formed a committee, and it is the best-kept bridge in the kingdom.~Join the committee|g-1 m1 l3|t~Offer him the tax office|g7|t
The Moat Monster~The castle says there is one. The moat is waist deep. Every week, somebody pays for the fish.~Go and look|55?l10:h1|l~Rent it for your own moat|w4|w
The Snow Knights~Children built them along the wall in the night. The besiegers have counted, and gone home.~Knight the children|m1 l3|l~Build more, every winter|w4|w
`, `
The Parrot's Testimony~It is the only survivor of the wreck. It knows eleven oaths and a latitude.~Follow the latitude|55?g11:g-1|t~Write down the oaths|l6|l
The Island That Was a Whale~The cook lit the fire. Nobody will ever let the cook forget it.~Hold on|50?v1:h1|w~Row|r3|t~Apologise to the whale|l6|l
The Governor of Nothing~He was sent to govern a colony, and the colony did not come. He has excellent forms.~Give him settlers|c1|g~Borrow the forms|l5|l
The Message From the Mint~Someone has been striking coins with a very slight smile on the king.~Leave the smile|l5|l~Recall them, and keep the silver|g7|m
The Mutineers' Garden~They took a ship, burned it, and planted potatoes. They would like to know if they are still in trouble.~Not with you|f6|g~Offer them a ship|w5|w
The Painted Longitude~A clock that keeps time at sea, and a clockmaker nobody at the Admiralty has answered in twelve years.~Answer him|l7|l~Buy the clock|g-2 r6|t
The Floating Market~Four hundred boats, moored so close that people have forgotten which ones are houses.~Buy pepper|g6|t~Buy breakfast|f6|g~Buy a house|c1|t
The Botanist's Trousers~He has filled them with seeds, tied the legs, and come back through the jungle without them, triumphant.~Plant the trousers|f7|g~Publish|l6|l
The Bottle Post~Forty bottles on one beach, all from the same lonely lighthouse keeper, all rather well written.~Write back|l6|l~Publish them|g6|t
The Steam Goose~An inventor has made it walk. She has not made it stop.~Buy the patent|g7|m~Chase it|50?l11:h1|l
The Quarantined Ship~Yellow flag, clean decks, a band playing. They would like some lemons, please.~Send lemons|f-2 m2|g~Buy the cargo at a discount|60?g12:h1|t
The Last Speaker~She is ninety, and there is nobody left to answer her. She speaks to you anyway, slowly, hopefully.~Learn to answer|l7|l~Write it down|l5 m1|l
The Pirate Schoolteacher~She retired. The class can navigate, splice, and board.~Endow the school|g-2 l5 w5|l~Hire the class|w5|w
The Glacier's Post Office~The mail coach went into a crevasse in a grandfather's day. It has just come out at the bottom, on time.~Deliver the letters|m1 l2|t~Read them|l6|l
The Wrong Continent~The captain has claimed it already. The people who live here have been very patient about it.~Apologise|m2|t~Claim it anyway|c2 m-1|w~Ask what it is called|l6|l
The Duchess and the Balloon~It was tethered. She has a small knife.~Go with her|50?r9:h1|t~Hold the rope|g3 l3|m
The Ice Merchant~He is shipping a frozen lake to the tropics. He has it mostly worked out.~Invest|55?g11:g-3|t~Sell him sawdust|g6|m
The Coral City~Streets, towers and a slow blue traffic of fish. The diver comes up and cannot stop talking.~Go down|55?l11:h1|l~Chart it, so nobody hits it|r4|t
The Deserted Fort~The flag is still up, and so is the kettle. The garrison went native, one at a time, and the last man left a note.~Read the note|l5|l~Man the fort|w5|w
The Tulip Sale~One bulb has just gone for the price of a house. The house has just gone for two bulbs.~Buy a bulb|40?g15:g-3|t~Sell every bulb you have|g7|t~Plant onions|f6|g
The Clockwork Chess Player~It has beaten two emperors. It smells, faintly, of lunch.~Play it|50?l11:g-2|l~Offer the lunch a job|l6|m
The Village That Moved~They took the houses with them. There are grooves in the hills where a church went by.~Follow the grooves|r4|t~Settle the gap|c1|g
The Survivor~He has been alone here for eleven years, and has written a constitution. It is rather good.~Take him home|l5 m1|l~Take the constitution|l7|l
The Smuggler Vicar~The crypt is full of brandy. The sermon is on temperance, and he means it.~Bless the brandy|g6|t~Inform the revenue|w4|w
The Glass Beach~A factory's rubbish and a century of tide. Children sort it by colour, and sell you the blue.~Buy the blue|g-1 l7|l~Find the factory|g6|m
The Night of the Comet~The whole town is on its roofs. Somebody has started a hymn, and somebody else a sweepstake.~Join the hymn|l6|l~Join the sweepstake|50?g11:g-2|t
The Unsinkable Raft~He has gone over the falls in it twice. He would like a third opinion.~Give it, from the bank|l5|l~Give it, from the raft|50?w9:h1|w
The Cartographers' Duel~One says it is a peninsula. One says it is an island. The tide is, at present, deciding.~Back the peninsula|50?c2:l2|t~Back the island|50?r7:l2|t~Bring lunch|m1|g
The Snuffbox Spy~Every guest at the embassy has the same snuffbox, and every one of them has picked up the wrong one.~Swap yours|60?w8:m-1|w~Return them all|m2|t
The Potato Riddle~The farmers would not plant it. So the king posted guards on a field of it, and told them to be very bad guards.~Post worse guards|f7|g~Admire the king|l5|l
The Lighthouse Twins~One keeps the light, one keeps the log. They have not agreed on the weather since childhood.~Read the log|l6|l~Buy oil for the light|g-1 r5|t
The Skeleton Crew~That is the ship's name. The crew are fine. They are sick of the joke.~Hire them|w5|w~Do not make the joke|m1 l1|t~Make the joke|50?w8:h1|w
The Rubber Tree~It bleeds milk, and the milk bounces. The chemist has not slept.~Ship it home|g7|m~Let the chemist sleep|l6|l
The Opera in the Jungle~Somebody carried it here, chandelier and all, over a mountain. Tonight is the first night.~Take a box|l6 m1|l~Sell oranges in the interval|g6|t
The Admiral's Parlour~The carpet has blue paint for water, and he has been winning on it since he retired.~Move a chair|60?w8:l2|w~Bring him tea|l5|l
The Anthropologist's Neighbours~They have been studying her for two years. Their notes are far better.~Read theirs|l7|l~Read hers|l4 m1|l
The Buried Telegraph~It clicks at night, and there is nobody at either end.~Answer|50?l12:l1|l~Dig up the copper|g6|m
The Revolution Next Door~They have stormed the prison, found seven people in it, and are not sure what to do next.~Send bread|f-3 m2|g~Send a constitution|l6|l~Send muskets, for a price|g8 m-1|w
The Bone Hunters~Two professors, one skeleton, both ends. They have each named it after themselves.~Buy both halves|g-2 l9|l~Let them dig|l5|l
The Tea Overboard~The harbour is brown and steaming. The culprits are in feathered hats and very bad disguises.~Laugh|m1 l1|t~Salvage the tea|g6|t~Send a bill|w3 g3|w
The Hot Spring Hotel~The mud is medicinal, they say, and the bill is very good for the hotel.~Lie in the mud|l5|l~Build another|g7|m
The Whalers' Truce~Two crews, one bay, and a mother with a calf between them. Nobody has picked up a harpoon since dawn.~Keep the truce|l6|l~Break it|g8 m-1|w
The Silk Worm Heist~Two monks with hollow walking sticks. They are walking very, very carefully.~Offer them a carriage|g7|t~Offer them a mulberry tree|f3 l4|g
The Map on the Tortoise~Somebody carved it there a century ago. It has grown, unevenly.~Work out the scale|55?r8:l2|t~Give the tortoise a lettuce|l6|l
The Two Harbour Masters~Each has a hat, a flag, and a different side for the ships to pass on.~Buy a third hat|w4|w~Paint a line|g5 l1|m
The Hurricane's Eye~Blue sky, no wind, and four hundred exhausted birds on the rigging.~Let them rest|l6|l~Make sail, now|50?v1:h1|w
The Prince Incognito~He is learning to be a carpenter. Everyone knows. He is quite a good carpenter.~Teach him joints|g5 m1|m~Bow very slightly|m1 l1|t
The Railway to Nowhere~It is four miles long, beautifully made, and the sheep love it.~Give it a somewhere|v1 g-4|m~Ride with the sheep|l6|l
The Wreck's Piano~It washed up in tune, except for one note. The islanders have built their music around the one note.~Listen|l6|l~Bring a tuner|m-1 g5|m~Bring dancers|m1 f1|t
The Sleepwalking Regiment~The whole barracks, in nightshirts, marching in perfect order toward the sea.~Turn them round|w5|w~Follow at a distance|l6|l
The Portrait Painter's Queue~Everyone who can pay is painted as a shepherd. Actual shepherds are charging to stand in the back.~Sit for one|g-1 l7|l~Send your shepherds|g6|t
The Great Sneeze~Pepper in the ventilators. The parliament of a small republic has been suspended until Friday.~Sell handkerchiefs|g6|t~Offer to mediate|m1 l2|t
The Island of Goats~One sailor left two goats here for later, a hundred years ago.~Eat well|f7|g~Count them|l5|l
The Fossil Fish~The fisherman says he catches one every few years, and throws it back. The museum has sat down.~Buy the next one|g-1 l8|l~Buy lunch|f6|g
The Copper-Bottomed Lie~The shipyard has sold the same hull to three navies.~Be the fourth, but faster|55?w9:g-3|w~Tell the other three|m2|t
The Prison Hulk Choir~You can hear it across the water at night. The warden has begun leaving the hatches open.~Pardon the tenors|l6|l~Offer them berths|w5|w
The Greenhouse on the Moor~Bananas, in the sleet. The gardener has not told his employer what the coal bill is.~Pay the bill|g-1 f9|g~Copy the glass|g6|m
The Fog Signal~A man with a gong, a stool, and forty years of being right at the last moment.~Give him a bell|g-1 l7|l~Sit with him|l5|l
The Rival Expedition~They got here first. They have left a flag, a tin of biscuits, and a note that says sorry.~Eat the biscuits|f6|g~Go further|55?r8:h1|t~Move the flag|w4 m-1|w
The Talking Drums~The news of your landing reached the capital four hours before you did, with a joke in it.~Learn the drums|l5 r2|l~Laugh at the joke|m1 l1|t
The Sea Serpent, Again~Everyone aboard saw it, and no two drawings match. One of them is quite clearly of the captain.~Print them all|g6|t~Sail toward it|50?l12:h1|w
The Unlucky Cannon~It has been captured in eleven battles, by eleven armies, all of whom then lost.~Give it to somebody|w5|w~Melt it into a bell|l6|l
The Beekeeper's Accounts~She keeps them for forty hives, and can show you which one is embezzling.~Hire her for the treasury|g7|t~Buy the honest honey|f6|g
The Garden of Meridians~A brass line in the grass. One foot is today, and the other, she insists, is yesterday.~Stand on it|l6|l~Move it to your capital|g-2 w6|w
The Silent Auction~It is a ghost ship, for sale as seen. Nobody has asked by whom.~Bid|50?g13:h1|t~Go aboard and look|l6|l
The Seed Vault~A cave full of jars, each with a name and a blessing. The keeper asks you to take some, in case.~Take some|f7|g~Leave some|f-1 l8|l
The Bridge Builders' Bet~One started from each bank. They will meet in the middle to within a hand's breadth, or not.~Hold the stakes|g6|t~Check the sums|55?l10:l3|m
The Duel of the Botanists~Weapons: orchids. Distance: twelve paces. The judges are bees.~Judge the judges|l6|l~Pick up the seeds|f6|g
The Retired Executioner~He grows dahlias. The children bring him their broken toys.~Bring him something broken|g5 l1|m~Buy dahlias|l5|l
The Echo Sounder~A cannonball, a rope, and a midshipman who has just asked for more rope, for the ninth time.~More rope|l7|l~Mark it "deep" and go|r3|t
The Volunteer Navy~It is a rowing club, really. They have painted eyes on the boats.~Commission them|w5|w~Race them|60?w8:g-1|w
The Weather Station~Snowed in since autumn. They have measured everything there is, twice, and have started on each other.~Collect the figures|l7|l~Collect the men|m1 l1|t
The Fireworks Factory~It is a tidy place. They are very, very tidy.~Buy the lot|50?w10:h1|w~Order a display|m1 l1|t
The Old Sailor's Tattoo~It is a chart, and the reef has moved since. He says that he will know the way when it itches.~Follow the itch|55?g12:r2|t~Copy the chart|r4|t
The Last Page~A diary, on a cairn, at the highest point of the island. The final entry is in ink that is not quite dry.~Look round|50?+way:l4|t~Write the next entry|l6|l
`];

// Places: these take a name and keep it in every age to come.
const PLACE = [`
The Singing Sand~salt~It hums when you walk down it, and roars when you run.~Run|l6|l~Heap it for the knappers|g7|m
{who}'s Fig Tree~tree~It has split the boulder it was born in, and it leans over the pool as if admiring the work.~Plant cuttings|f4 c1|g~Eat until it hurts|f9|g
The Skull Ford~bones~Someone has set nine skulls on stakes to mark the shallows. It is thoughtful, in its way.~Cross where they say|r4|t~Add a warning of your own|w2|w
The Whistling Cave~cave~It breathes in all morning, and out all afternoon.~Learn its hours|l6|l~Dry meat in the draught|f8|g
{who}'s Eel Pool~spring~You put a hand in, and the bottom of the pool moves away.~Weave traps|f8|g~Leave the old one be|l6|l
The Long Barrow~stones~A hill that somebody made. The door is low, so that you have to bow.~Bow|l7|l~Take the bronze-coloured beads|g7 m-1|w
The Ochre Pit~rock~Red to the elbow, red to the knee. The children will be red until spring.~Paint the shelters|l5 g2|l~Trade it in cakes|g8|t
{who}'s Hollow~den~A bowl in the hills with one way in. The previous owner had claws.~Clear it out|F4:f6 c1|w~Watch from the rim|#hill15|w
The Burnt Hill~view~Lightning likes this place. Nothing grows higher than a hand, and you can see for ever.~Light a signal fire|r4|t~Swear oaths up here|w2|w
The Salt Lick~salt~Deer, elk, aurochs, all licking the same grey rock, on terms of truce.~Respect the truce|l6|l~Do not|f9|w
The Alder Bridge~tree~One tree fell across, and fifty years of feet have done the rest.~Widen it|c1 g3|m~Cross, and keep going|r4|t
The Shivering Stones~stones~They are cold in summer. The butter keeps for weeks.~Build a cold store|f8|g~Ask why|l6|l
The Mammoth Trap~bones~Ditch, stakes, and at the bottom, tusks like fallen trees.~Haul up the ivory|g8|m~Learn how they drove it|#grass15 #marsh15|w
{who}'s Clearing~grain~Knee-deep in clover, and so quiet that you can hear the bees change their minds.~Bring the family to see it|c2|g~Tell nobody for a week|l6|l
`, `
The Lion Gate~stones~Two stone lions, one much better than the other. Father and son, the masons say.~Finish the worse one|l7|m~Hang gates on it|w4|w
The Laughing Spring~spring~It bubbles, and everyone who drinks starts to giggle. The priests are not sure about it.~Build a bathhouse|g7 m1|t~Build a very serious temple|l8|l
{who}'s Threshing Floor~grain~A ring of flat rock on a windy hill, polished by nobody knows how many hooves.~Thresh here|f9|g~Dance here|l7|l
The Tin Stair~rock~Steps cut into the lode, each one worn by a different foot.~Reopen it|g9|m~Follow it to the end|55?g13:h1|m
The Sleeping Bull~view~A hill in the shape of one. Farmers will not plough the nose.~Sacrifice to it|f-2 l9|l~Fort on the shoulders|w4|w
The Black Oasis~spring~Palms, dates, and tents of nine nations, with a rope down the middle that everyone steps over.~Host the wells|m2|t~Buy the date harvest|f9|g
The Charioteers' Grave~bones~They buried the horses standing.~Learn the harness|#grass15 #dry15|w~Leave a bridle|l7|l
{who}'s Quarry~rock~An unfinished giant lies in it, on his back, looking at the sky. He seems content.~Finish the face|l7|l~Cut blocks around him|b1 g3|m
The Drowned Forest~tree~The trunks stand in the shallows, black as iron, and nearly as hard.~Raise the timber|g9|m~Learn the channels|#water15 #marsh15|w
The Thousand Steps~view~There are nine hundred and twelve. Pilgrims are asked not to bring it up.~Climb them|l7|l~Add eighty-eight|g-3 l5 m1|m
The Bone Orchard~bones~An old battlefield, and somebody has planted pears.~Harvest|f8|g~Read the ground|w4|w
The Smugglers' Stair~cave~Sea at the bottom, market at the top, and no questions on the landings.~Tax it|g8|t~Use it|r4 g3|t
The Tower of Doves~ruin~Ten thousand nest holes, one door, one very patient man with a shovel.~Spread it on the fields|f9|g~Train the birds|r3 l3|t
The Old Wolf's Cairn~den~The bandits here have a chief, a flag, and a complaints procedure.~Take the hill|F8:g11 w2|w~File a complaint|l5 m1|t
`, `
The Weir of Bells~spring~Each sluice has one, and the river plays a slow tune, all the way down.~Tune it|l8|l~Fit mills|g9|m
{who}'s Folly~ruin~A bridge with no river. The river is expected.~Dig the river|c2|m~Charge to look at it|g8|t
The Bastion Rock~stones~Four armies have tried to climb it. It has a very good collection of ladders.~Garrison it|w7|w~Sell the ladders|g9|t
The Hanging Abbey~view~It is bolted to the cliff. The monks pray, among other things, for the bolts.~Send iron|g-2 l11|l~Learn their paths|#mtn15 #hill10|w
The Plague Stone~stones~A hollow full of vinegar, where coins were left for bread. The hollow is worn deep.~Keep it filled|m2|t~Write down what happened|l8|l
The Wild Vines of {who}~grain~Some monk's vineyard, four hundred years without a monk.~Prune|f10|g~Cellar|g9|t
The Drovers' Green~herd~Ten roads meet here, and none of them was ever built. Cattle did it.~Hold a fair|g8 m1|t~Follow the oldest one|r5|t
The Oathing Oak~tree~Kings have been chosen under it, and one or two have been hanged from it.~Swear in the host|w6|w~Plant an acorn at home|l8|l
The Silver Cave~cave~Candles, a hundred of them, and the walls send back a hundred thousand.~Mine it|g10|m~Sing in it|l8|l
{who}'s Causeway~salt~It is dry for two hours, twice a day. The villagers can tell a stranger by the running.~Learn the tides|#water15 #marsh10|w~Settle the far side|c2|g
The Burned Keep~ruin~The stairs go up five floors to nothing at all, and the view is superb.~Rebuild it|b1 w3|m~Leave it for the poets|l8|l
The Giant's Chessboard~stones~Fields, dark and light, and no farmer will say who ploughed them that way.~Farm it as it is|f10|g~Drill on it|w6|w
The Moor of Lanterns~view~Blue lights at night. Go toward them, and you will be there for a very long time.~Map the firm ground|r5|t~Follow one|50?l14:h1|l
The Freebooters' Hall~den~They have a long table, a throne made of tax chests, and an unusually honest accountant.~Storm it|F15:g13 w3|w~Hire the accountant|g8|t
`, `
The Harbour of Masts~salt~Every wreck for two centuries has been planted here upright. It looks like a winter wood.~Salvage|g11|m~Hang lamps on them|l8 m1|l
{who}'s Observatory Hill~view~No trees, no towns, and more sky than anyone is used to.~Build the dome|l11|l~Build a semaphore|r7|t
The Singing Glacier~spring~It cracks in thirds and fifths. A composer has moved in, with a great many blankets.~Sponsor the symphony|g-2 l13|l~Ship the ice|g10|t
The Saffron Fields~grain~Purple to the horizon for nine days, and then a year's wages in a jar.~Farm it|f11|g~Trade it|g11|t
The Stone Ship~ruin~A temple in the shape of a galleon, a hundred miles inland, carved by people who had seen one once.~Measure it|l10|l~Hold a regatta anyway|m2 g3|t
The Cape of {who}~view~Two seas meet, and do not get on.~Put a light on it|r6|t~Put guns on it|w10|w
The Turtle Beaches~bones~On one night a year the whole shore gets up and walks.~Protect it|l10|l~Provision the fleet|f12|g
The Emerald Mine~cave~The seam is as wide as a hand, and it goes down past the end of the rope.~Longer rope|60?g17:h1|m~Lease it|g10|t
The Mangrove Maze~tree~The roots are taller than the ship, and something has been moving the marker buoys.~Learn the channels|#marsh25 #water10|w~Settle the edges|c3|g
The Whispering Gallery~cave~A word at one end arrives at the other, clear as a coin, and slightly improved.~Hold talks here|m2|t~Test it|l10|l
The Great Tar Lake~rock~It swallows about one cart a month, and gives back an elephant every century or so.~Caulk the fleet|w5 g6|m~Dig out the elephants|l11|l
{who}'s Portage~salt~Three miles of rollers and rope, and the ships go by overhead, between the trees.~Keep it greased|v1 g-2|t~Charge by the ton|g11|t
The High Pasture Road~herd~Llamas, in single file, in hats. They have right of way.~Buy wool|g10|t~Learn to walk up here|#mtn15 #hill15|w
The Brethren's Rock~den~A pirate republic with an elected captain, sick pay, and forty guns.~Storm it|F24:g17 w4|w~Recognise the republic|g6 m1|t~Study the sick pay|l9|l
`];

// Only beyond the frontier
const BEYOND = [`
The Lake in the Sky~spring~It lies in the top of a mountain, perfectly round. There are stars in it at noon.~Swim|60?l18:h1|l~Fill every skin you have|f16|g
`, `
The Sea of Grass~herd~No tree, no hill, no edge, and wild horses going by like weather.~Catch some|v1 f8|t~Settle in the middle of it|c4|g
`, `
The Forest of Statues~stones~Thousands, all facing the way you came. Some of the faces are familiar.~Carry one home|l20|l~Walk in the direction they are facing away from|r10|t
`, `
The Valley of Smokes~view~The ground breathes, the rivers boil, and there are flowers that grow nowhere else in the world.~Survey it|l26|l~Harness it|g26|m
`];

// Turning points: customs, laws, crowns and constitutions. A few come in each age, drawn at random. What is chosen lasts for good.
const TURN = [`
A new custom: supper~Somebody has to eat first. Everybody has gone quiet, and is looking at the pot.~The children|!gY1|g|Custom: children eat first. Food buildings give 1 more for good.~Whoever cooked|!mY1|m|Custom: the cook eats first. Craft buildings give 1 more for good.~The guest|!route1|t|Custom: the guest eats first. Routes pay 1 more for good.
A new custom: the dead~{hero} was very old, and it was a kind morning for it. Nobody has done this here before. Where do we put the ones we love?~Under the hearth|!lY1|l|Custom: the dead sleep under the hearth. Lore buildings give 1 more for good.~On the hill, facing out|!wY1|w|Custom: the dead keep watch. Forts give 1 more might for good.~In the field|!gY1|g|Custom: the dead go into the field. Food buildings give 1 more for good.
A new custom: names~A baby, three days old, furious, and still called "that one." There is a line of people with suggestions.~After whoever she looks like|!lY1|l|Custom: names are handed down. Lore buildings give 1 more for good.~After what she first grabs|!mY1|m|Custom: named for the first thing held. It was a hammer. Craft buildings give 1 more for good.~She can choose, later|!claim-8|g|Custom: everyone picks their own name. Settling is 8% cheaper for good.
A new custom: strangers~There is a face at the edge of the firelight, and then there is not. It will be back. What do we do when it is?~Leave a bowl out|!route1|t|Custom: the bowl by the door. Routes pay 1 more for good.~Leave a spear out|!might2|w|Custom: the spear by the door. 2 might for good.~Leave the door open|!tY1|t|Custom: the open door. Trade buildings give 1 more for good.
A new custom: the day of rest~{hero2} lay down in the sun, and has declared that it is not laziness if everybody does it at once.~Every seventh day|!lY1|l|Custom: the seventh day is for stories. Lore buildings give 1 more for good.~When the work is done|!build-8|m|Custom: rest when it is done. Building is 8% cheaper for good.~When it rains|!gY1|g|Custom: rain is a holiday. Food buildings give 1 more for good.
A new custom: a broken promise~{hero} said they would mend the roof. It has rained on {hero2} for nine nights. Everyone wants to know what a promise is, exactly.~Something you say out loud, before witnesses|!lY1|l|Custom: the spoken promise. Lore buildings give 1 more for good.~Something you leave a token for|!tY1|t|Custom: the promise token. Trade buildings give 1 more for good.~Something you bleed for|!might2|w|Custom: the blood promise. 2 might for good.
A new custom: the hunt~One deer, two spears in it, and two people standing over it with their arms folded.~The first spear keeps it|!might2|w|Custom: first spear. 2 might for good.~The fire keeps it|!gY1|g|Custom: the shared kill. Food buildings give 1 more for good.~Whoever made the spears keeps it|!mY1|m|Custom: the maker's share. Craft buildings give 1 more for good.
A new custom: the leader~Until now nobody has asked who is in charge. This morning three people answered at once.~Whoever knows the most stories|!lY1|l|Custom: the teller leads. Lore buildings give 1 more for good.~Whoever walks in front|!mv1|t|Custom: whoever walks in front, leads. Everyone moves 1 further until the age ends.~Whoever nobody can knock down|!might3|w|Custom: the last one standing leads. 3 might for good.
A new custom: the river's share~The river gives fish, and last night it took a hut. {hero2} thinks that it wants something. {hero} thinks that it is a river.~Give it the first fish of the year|!gY1|g|Custom: the river's share. Food buildings give 1 more for good.~Build further back|!build-8|m|Custom: one spear's length from the water. Building is 8% cheaper for good.~Ask it, politely, every spring|!lY1|l|Custom: talking to the river. Lore buildings give 1 more for good.
A new custom: the coming of age~Two of the children have announced that they are not children. They would like to know how it is done.~A night alone on the hill|!sight1|l|Custom: the night on the hill. Everyone sees 1 further for good.~A tool made without help|!mY1|m|Custom: the proving tool. Craft buildings give 1 more for good.~A journey, there and back|!route1|t|Custom: the proving walk. Routes pay 1 more for good.
`, `
The law of debt~A potter owes a farmer, who owes a priest, who owes the potter. All three are at your door, and all three are owed.~Wipe the slate, every seven years|!gY1|g|Law: the clean slate. Food buildings give 1 more for good.~Write it down, with interest|!tY1|t|Law: the written debt. Trade buildings give 1 more for good.~A debtor may work it off|!mY1|m|Law: the working debt. Craft buildings give 1 more for good.
The law of strangers~A foreigner has been cheated in the market. It was done quite legally. There is no law about foreigners.~The same law for everyone|!route2|t|Law: one measure for all. Routes pay 2 more for good.~They bring their own judge|!tY1|t|Law: the foreign bench. Trade buildings give 1 more for good.~They leave their swords at the gate|!wY1|w|Law: the peace of the gate. Forts give 1 more might for good.
The law of water~Upstream has a new ditch. Downstream has a dry one, and a great many shovels, held at shoulder height.~Turns, by the shadow of a stick|!gY1|g|Law: the water clock. Food buildings give 1 more for good.~Whoever digs, drinks|!claim-10|g|Law: the digger's right. Settling is 10% cheaper for good.~The temple keeps the sluice|!lY1|l|Law: the holy sluice. Lore buildings give 1 more for good.
The law of the calendar~The priests' year is ten days short, and the harvest festival now falls in the snow. People are being brave about it.~Add a week, and call it nothing|!lY1|l|Law: the days outside the year. Lore buildings give 1 more for good.~Follow the farmers instead|!gY1|g|Law: the farmers' year. Food buildings give 1 more for good.~Add a week, and call it a fair|!tY1|t|Law: the fair days. Trade buildings give 1 more for good.
The law of inheritance~The richest man in town has died, leaving one ox and four children. The ox is trying not to be noticed.~The eldest takes all|!might4|w|Law: the eldest takes all, and the others take up spears. 4 might for good.~Equal shares|!claim-10|g|Law: equal shares. The young go looking for land. Settling is 10% cheaper for good.~Whoever stays and does the work|!mY1|m|Law: the worker's share. Craft buildings give 1 more for good.
The law of the image~A sculptor has finished the new god, and it has your nose. The temple would like a ruling.~Gods look like nobody|!lY1|l|Law: the faceless god. Lore buildings give 1 more for good.~Leave the nose|!might4|w|Law: the ruler's nose. 4 might for good.~Everyone may carve their own|!mY1|m|Law: every house its god. Craft buildings give 1 more for good.
The law of measures~A cubit is the length of the king's forearm. The new king is quite short, and every door in town is now illegal.~Cast one in bronze, and lock it up|!build-10|m|Law: the bronze cubit. Building is 10% cheaper for good.~Hang it in the market|!tY1|t|Law: the public measure. Trade buildings give 1 more for good.~Keep the old king's arm|!lY1|l|Law: the old king's arm. It is in a box. Lore buildings give 1 more for good.
The law of arms~After last night's wedding, the town would like to discuss who should be allowed to own an axe.~Everyone, and they drill|!wY1|w|Law: the town levy. Forts give 1 more might for good.~Only the watch|!build-10|m|Law: the kept peace. Building is 10% cheaper for good.~Everyone, but not at weddings|!gY1|g|Law: no axes at weddings. Food buildings give 1 more for good.
The law of theft~The thief is eight years old. The loaf is on the table as evidence, with a bite out of it.~Feed the child, fine the street|!gY1|g|Law: the hungry are not thieves. Food buildings give 1 more for good.~An apprenticeship, with the baker|!mY1|m|Law: thieves learn a trade. Craft buildings give 1 more for good.~The same as for anyone|!might4|w|Law: no exceptions. 4 might for good.
The law of roads~A cart is stuck across the high street. A second cart is explaining to it about right of way.~Keep to the left|!mv1|t|Law: keep to the left. Everyone moves 1 further until the age ends.~The heavier load goes first|!mY1|m|Law: the heavy load goes first. Craft buildings give 1 more for good.~Whoever has come furthest goes first|!route2|t|Law: the furthest goes first. Routes pay 2 more for good.
The law of silence~A play in the square has made fun of the council. It was accurate, and it was extremely funny.~The stage is free|!lY1|l|Law: the free stage. Lore buildings give 1 more for good.~The council may write a reply|!tY1|t|Law: the right of reply. It sells out nightly. Trade buildings give 1 more for good.~Close the play|!wY1|w|Law: the closed stage. Forts give 1 more might for good.
The law of the hearth~A wife has put her husband's sandals outside the door. Is that a divorce? He says that it is laundry.~Sandals are final|!lY1|l|Law: the sandals. Lore buildings give 1 more for good.~The house belongs to whoever built it|!build-10|m|Law: the builder's house. Building is 10% cheaper for good.~The fields are split down the middle|!gY1|g|Law: the split field. Food buildings give 1 more for good.
The law of beasts~An ox has gored a neighbour. The ox had been spoken to about this before.~The owner pays|!tY1|t|Law: the owner pays. Trade buildings give 1 more for good.~The ox is tried|!lY1|l|Law: beasts may be tried. The ox lost. Lore buildings give 1 more for good.~The ox joins the army|!might4|w|Law: the bad ox. 4 might for good.
`, `
The crown and the altar~The archbishop holds the crown a hand's breadth above your head, and pauses. It has gone on for some time.~Kneel|!lY1|l|The anointed crown. Lore buildings give 1 more for good.~Take it, and put it on yourself|!might8|w|The taken crown. 8 might for good.~Ask what the abbey would like|!build-10|m|The bargained crown. Building is 10% cheaper for good.
The question of serfs~A village has walked off its lord's land in the night, all of it, with the church bell on a cart. They have come to you.~Town air makes free|!mY1|m|The free towns. Craft buildings give 1 more for good.~Give them empty land|!claim-10|g|The runaways' grant. Settling is 10% cheaper for good.~Give them pikes|!wY1|w|The village pikes. Forts give 1 more might for good.
The great council~It has met for the first time. Nobody knows where to sit, and it has become the only subject.~By rank|!might8|w|The ranked council. 8 might for good.~In a circle|!lY1|l|The round council. Lore buildings give 1 more for good.~By trade|!mY1|m|The council of guilds. Craft buildings give 1 more for good.
The royal marriage~There are three portraits on three easels. The painters have all been very generous, in different ways.~The heiress with the harbours|!route3|t|The harbour match. Routes pay 3 more for good.~The general's daughter, who is also a general|!might8|w|The general's match. 8 might for good.~The one who wrote back|!lY1|l|The love match. Lore buildings give 1 more for good.
The forest charter~The king's deer have eaten the commons bare. A commoner has eaten one of the king's deer.~Open the forests|!gY1|g|The open forest. Food buildings give 1 more for good.~Sell licences|!tY1|t|The forest licence. Trade buildings give 1 more for good.~Foresters, with bows|!#forest15|w|The king's foresters. Everyone fights 15% better in forest for good.
The question of the tongue~The court speaks one language, the market another, and the law a third, which nobody has spoken aloud for years.~The market's|!tY1|t|The common tongue. Trade buildings give 1 more for good.~The law's|!lY1|l|The learned tongue. Lore buildings give 1 more for good.~All three, shouted|!route3|t|The three tongues. Routes pay 3 more for good.
The succession~{hero} has the ring. {hero2} has the army. Both have sent flowers.~The ring|!lY1|l|The ring decided it. Lore buildings give 1 more for good.~The army|!might8|w|The army decided it. 8 might for good.~They can rule on alternate days|!build-10|m|The two crowns. Each finishes what the other begins, out of spite. Building is 10% cheaper for good.
The guilds' demand~The bakers, the coopers and the goldsmiths have stopped work. The city has never been so quiet, or so hungry.~A seat at the table|!mY1|m|The guild seat. Craft buildings give 1 more for good.~A fixed price for bread|!gY1|g|The bread law. Food buildings give 1 more for good.~A royal monopoly each|!tY1|t|The monopolies. Trade buildings give 1 more for good.
The holy war~A barefoot preacher has filled the square, and is pointing at the horizon. The horizon has not done anything.~Take up the banner|!might9|w|The banner was taken up. 9 might for good.~Send pilgrims instead|!route3|t|The pilgrims went instead. Routes pay 3 more for good.~Invite him to the abbey, for a long time|!lY1|l|The preacher was given a library. Lore buildings give 1 more for good.
The king's highway~Two lords have each built half of a bridge. They have not built the same half.~The crown builds the roads|!mv1|m|The king's highway. Everyone moves 1 further until the age ends.~Whoever builds, tolls|!tY1|t|The toll roads. Trade buildings give 1 more for good.~The army builds the roads|!wY1|w|The host's road. Forts give 1 more might for good.
The university~Forty students and a goat have occupied a barn and are calling it a university. The town would like them to stop singing.~Give them a charter|!lY1|l|The chartered barn. Lore buildings give 1 more for good.~Give them a syllabus|!mY1|m|The useful university. Craft buildings give 1 more for good.~Keep the goat|!gY1|g|The goat is a fellow of the college. Food buildings give 1 more for good.
The oath of the host~The captains will swear, but they want to know to what. {hero} suggests the crown. {hero2} suggests the pay.~To the crown|!might8|w|Sworn to the crown. 8 might for good.~To the land|!claim-10|g|Sworn to the land. Settling is 10% cheaper for good.~To each other|!wY1|w|Sworn to each other. Forts give 1 more might for good.
`, `
The bill of rights~It began as a list of ten. It is now a list of four hundred, and somebody has just proposed the right to shorten the list.~To speak|!lY2|l|The right to speak. Academies give 2 more lore for good.~To own|!mY2|m|The right to own. Manufactories give 2 more goods for good.~To wander|!claim-12|g|The right to wander. Settling is 12% cheaper for good.
The national bank~The treasury is a room with a man in it. He would like either an assistant, or a holiday.~Print money, carefully|!tY2|t|The careful bank. Ports give 2 more goods for good.~Lend to the makers|!mY2|m|The makers' bank. Manufactories give 2 more goods for good.~Lend to the navy|!might13|w|The navy bank. 13 might for good.
The abolition~A sailor has stood up in the public gallery, and put a pair of iron cuffs on the rail. Nobody has told him to sit down.~End it, today, everywhere|!lY2|l|The cuffs were melted. Academies give 2 more lore for good.~End it, and hunt the ships that do it|!might14|w|The free squadron. 14 might for good.~End it, and give them the land they worked|!gY2|g|The land was given. Breadbaskets give 2 more food for good.
The flag~There have been six hundred entries. Four hundred of them have a lion, and one has a duck.~The lion|!might13|w|The lion flag. 13 might for good.~The duck|!route4|t|The duck flag. It is loved in every port. Routes pay 4 more for good.~The first fire|!lY2|l|The hearth flag. Academies give 2 more lore for good.
The vote~A petition has come in, nine miles long, on a cart. It was pulled here by the people who signed it.~Everyone|!gY2|g|The wide vote. Breadbaskets give 2 more food for good.~Everyone who can read the petition|!lY2|l|The reading vote. Schools opened by the hundred. Academies give 2 more lore for good.~Everyone who served|!wY2|w|The soldiers' vote. Star forts give 2 more might for good.
The new capital~The old one is crowded, beautiful, and slightly on fire. A surveyor has unrolled a very large, very empty map.~Straight streets, on the plain|!build-12|m|The planned capital. Building is 12% cheaper for good.~On the best harbour|!tY2|t|The harbour capital. Ports give 2 more goods for good.~Stay, and buy buckets|!lY2|l|The old capital stayed. Academies give 2 more lore for good.
The national anthem~The composer has written it in a key that nobody can sing. Everybody has begun to love it for that reason.~Keep the high note|!lY2|l|The impossible anthem. Academies give 2 more lore for good.~Give it a drum|!might13|w|The marching anthem. 13 might for good.~Use the milking song|!gY2|g|The milking song. Breadbaskets give 2 more food for good.
The patent office~One clerk, one stamp, and a queue that reaches the river. The man at the front has invented the queue.~Ten years, then it belongs to all|!mY2|m|The ten-year patent. Manufactories give 2 more goods for good.~Knowledge is free|!lY2|l|The open book. Academies give 2 more lore for good.~Sell them abroad|!route4|t|The export patent. Routes pay 4 more for good.
The far provinces~A letter from the edge of the country, four months old. It asks who, exactly, they are supposed to be.~Self-government|!route4|t|The home-rule act. Routes pay 4 more for good.~Seats in the capital|!claim-12|g|The far seats. Settling is 12% cheaper for good.~A garrison and a brass band|!wY2|w|The garrisons, and the band. Star forts give 2 more might for good.
The question of the crown~Nobody dislikes the king. Nobody, when asked, can say what he does. He has asked, too.~Keep him, for the stamps|!tY2|t|The ornamental crown. Ports give 2 more goods for good.~Elect the next one|!lY2|l|The elected head. Academies give 2 more lore for good.~Give him a regiment|!might13|w|The soldier king. 13 might for good.
The working day~The mill bell rings at five. This morning nobody came, and the whole town is standing in the park, in its best clothes, being quiet.~Ten hours, and Sundays|!mY2|m|The ten-hour act. Manufactories give 2 more goods for good.~A garden for every worker|!gY2|g|The garden act. Breadbaskets give 2 more food for good.~A library for every mill|!lY2|l|The mill libraries. Academies give 2 more lore for good.
`];

// Small things that happen at home. Drawn at random every few turns.
const DAYS = [`
The missing pot~It has been found. It was on {hero}'s head the entire time, and nobody wanted to say.~Say nothing|l5|l~Say something|m1 g3|t~Make more pots|g6|m
The dog has had puppies~There are nine of them. They are in your bed, and it is, apparently, their bed.~Train them to hunt|w2|w~Give one to every neighbour|m2|t~Sleep on the floor|l5|l
The new soup~{hero} has put everything in it. {hero2} has asked, carefully, what "everything" means.~Ask for seconds|f7|g~Write it down, as a warning|l5|l~Serve it to visitors|w1 r2|w
Tracks in the snow~They come up to the door, stop for some time, and go away again. They are not from a person, and they are not from anything else either.~Follow them|r4|t~Sweep the step, and say good night|l5|l~Sit up with a spear|w2|w
The tooth~{hero2} has toothache. Everyone has a cure, and everyone's cure is different, and one of them is a rock.~The bitter bark|l5|l~The rock|w2|w~A great deal of soft food|f6|g
A roof falls in~Nobody was under it but the goat, and the goat is delighted.~Build it better|b1|m~Build it further away|c1|g~Ask the goat what happened|l5|l
The tall child~{hero} has grown a hand's breadth since spring, and can now see over things. A whole new world has opened up, and it is mostly shelves.~Send them up the tall tree|r4|t~Give them the long spear|w2|w~Have them pick fruit|f7|g
The bad dream~Three people had the same one. There was a wall in it, and something patient on the other side.~Build a wall|w2 g2|w~Tell it round the fire until it is funny|l6|l~Ask next door whether they had it too|m1 r2|t
The geese come over~The whole sky is full of them, and it takes until dark. Nobody gets a thing done.~Watch|l5|l~Nets|f8|g~Follow them|r4|t
The two songs~The women have one, the men have another. This evening, by accident, they were sung at the same time, and they fit.~Sing it again|l6|l~Teach it to the neighbours|m2|t~March to it|w2|w
The mushroom season~{hero2} has gone out with a basket and come back without the basket, or the shoes, very happy.~Find the basket|60?f9:l3|g~Ask what they saw|l5|l~Find the shoes|r3|t
The unfair game~The old men have a game with stones. The rules seem to depend on who is winning.~Learn the rules|l5|l~Carve a proper board|g6|m~Change the winner|60?g8:m-1|t
The first frost~It came in the night and wrote on everything. The beans are finished.~Dig the roots before it hardens|f7|g~Hang the hides in the doorways|g6|m~Read what it wrote|l5|l
The visitor who will not leave~He came for one night. That was at the new moon. He has opinions on the firewood.~Give him an axe|g7|m~Give him directions|r4|t~Give him a story he has to go and tell|m2|t
`, `
The leaning granary~It leans a little more each harvest. The architect says it is resting.~Prop it with a second granary|b1|m~Empty it, quickly, at a feast|m1 f4|g~Sell tickets|g8|t
The king list~The scribes have found a gap of forty years. They would like permission to put somebody in it.~Put {hero} in it|w4|w~Leave the gap|l8|l~Sell the place|g9|t
The bronze thieves~Someone is stealing the statues, feet first. There is now a row of ankles along the avenue.~Set a watch|w4|w~Cast new ones, hollow|g8|m~Plant flowers in the ankles|l8|l
A good year for snakes~The granary has no mice. This is because the granary has something else.~Declare them sacred|l8|l~Declare a bounty|w3 g3|w~Leave the door open and wait|f8|g
The wrong prophecy~The oracle said that a great city would fall. It has now been pointed out to her which city she is standing in.~Ask her to be more specific|l8|l~Strengthen the walls|w5|w~Tell the neighbours it is them|60?g11:m-1|t
The wedding of the rivers~By old custom the two streams must be married every ninth year. This year, one of them is late.~Dig it a channel|c2|m~Hold the feast without it|f9|g~Send somebody upstream to look|r5|t
The children's strike~They will not weed until somebody explains why. The question has been passed up as far as you.~Explain|l8|l~Pay them|g-2 f11|t~Weed|f8|g
The painted wall~Somebody drew on the palace in the night. It is a drawing of the palace, with somebody drawing on it.~Hire them|g8|m~Frame it|l8|l~Post a guard, and see what is drawn next|w2 l5|w
The market fire~It started at the lamp oil stall. It was next to the straw stall. There will be a meeting.~Rebuild in brick|b1|m~Everybody carries water, everybody eats|m1 f4|g~Move the straw stall|g7|t
The deaf bell~The new temple bell makes no sound at all. The priests say that it can be heard by the right people.~Listen|l8|l~Recast it|g8|m~Ring it at {foe}|w4|w
The long drought~The river has dropped far enough to show a row of stone steps, going down.~Go down|55?g13:l3|m~Dig wells|f8|g~Pray on the steps|l8|l
The wandering tribe~They ask to graze through your lands, two weeks, as they have every year since before you had lands.~Of course|m1 f5|t~For a fee|g8|t~Ask them to stay|c2|g
The astronomer's bet~She says that the sun will go out on Tuesday, for about as long as it takes to boil an egg.~Bet on her|60?g12:g-2|t~Prepare the people|l8|l~Tell {foe} that you are the one doing it|w4|w
The clay army of ants~They have a road, a granary and a war. Work has stopped all along the street, and people are choosing sides.~Study the granary|f8|g~Study the war|w4|w~Study the road|v1|t
`, `
The comet~It has been up there for a week. Everybody agrees that it is about somebody else.~It is about us|w6|w~It is about {foe}|60?g13:m-1|t~It is ice, says a monk, and is ignored|l9|l
The cathedral cat~It has taken to sleeping on the altar. The congregation has doubled.~Leave it|l9|l~Sell small tin cats|g9|t~Appoint it|m1 l4|l
The royal menagerie~The gift from the south has arrived. It is as tall as the gatehouse, it is spotted, and it is eating the thatch.~Parade it|m2|t~Study it|l9|l~Raise the gatehouse|w5|m
The bread that rose~The baker left it overnight by mistake, and now the shop is full of it. The queue goes round the church.~Learn the mistake|f11|g~Tax the queue|g9|t~Feed the garrison|w6|w
The cold summer~The sun is the colour of a coin, and there was frost on the hay in June.~Open the barns|f-3 m2 l3|g~Buy grain before anyone else notices|60?f14:g-2|t~Hold the walls|w6|w
The book of beasts~A monk has illustrated every animal in the world. He has seen four of them.~Print it anyway|l9|l~Send him to look|r6|t~Sell the one with the elephant|g9|t
The knight's complaint~He has been looking for a dragon for eleven years. He would like you to either supply one, or say so.~Say so|w6|w~Point somewhere far away|r6|t~Build him one|g-1 l10|m
The tournament~{hero} has won everything, with a visor down, and will not say who they are. Everybody knows. It is the limp.~Pretend to be amazed|w6|w~Knight the limp|m1 w3|w~Charge for seats|g9|t
The frozen harbour~Forty ships, stuck fast, and forty crews playing one enormous game of football between them.~Join in|m2|t~Bill them for mooring|g9|t~Saw them out|g4 f5|m
The confession~The keeper of the treasury has come to you in tears. It is about eleven coins, thirty years ago.~Forgive him|l9|l~Give him another eleven|m1 g4|t~Audit everything|60?g13:g4|m
The bell-ringers' mutiny~They want shorter services. They are making their case at four in the morning.~Agree at once|l9|l~Cut the ropes|w6|w~Move the town council next door|g9|m
The singing plough~A farmer has fixed a bell to the share, so that the horse does not get lonely. The whole valley is in tune now.~Order a thousand|f11|g~Pair it with the abbey|l9|l~Hire the farmer|g9|m
The hostage~{foe}'s youngest son is here as a guarantee of peace. He is seven, and he has taken over the kitchen.~Teach him chess|m2|t~Teach him the sword|w6|w~Ask for the recipe|f11|g
The bad map~It has been noticed that the kingdom, as drawn, is the shape of a duck. {foe} noticed it first.~Redraw it, larger|c2|g~Send surveyors|r6|t~Put a duck on the coins|g5 m1|m
`, `
The museum heist~Nothing was taken. One thing was added. The curators cannot work out which.~Find it|50?l17:l6|l~Double the guard|w9|w~Sell tickets to look for it|g12|t
The weather balloon~It came down in a village, where it was tried, convicted, and beaten with rakes.~Apologise to the village|m1 l7|l~Ask for the rakes back|g12|m~Send a bigger one|r8|t
The giant pumpkin~It is the size of a coach. The grower will not say how. The horses have begun to look nervous.~Buy the seeds|f13|g~Buy the pumpkin|m1 f6|t~Measure it, for science|l11|l
The statue nobody ordered~It arrived by sea, in pieces, with a bill, and a torch the size of a church.~Put it in the harbour|m2|t~Melt it|g13|m~Climb it|r7|t
The unfinished symphony~The composer has died after two movements. The orchestra stops there every night, and nobody leaves.~Leave it|l12|l~Hold a competition|g11|t~Finish it with cannon|w9|w
The telegram~It says STOP. That is all that it says. It is from the embassy with {foe}.~Stop|m2|t~Do not stop|w10|w~Ask the clerk to check the wire|60?l15:l6|m
The strike at the lighthouse~The keeper wants a window that faces the other way.~Give him one|l11|l~Give him a season off, and send poets|m1 l6|l~Automate it|g12|m
The polar bear~It came in on an iceberg, walked up the high street, and is asleep in the fish market.~Let it sleep|l11|l~Give it a ship north|m1 r4|t~Recruit it|50?w14:g-2|w
The great exhibition~It is a hall made of glass, with a tree already inside it, and two thousand people asking about the toilets.~Show the machines|g13|m~Show the world|m2|t~Show the tree|l11|l
The spelling reform~The academy has voted to remove eleven letters. The printers have voted to remove the academy.~Side with the printers|g12|m~Side with the academy|l12|l~Let the children decide|f7 l5|g
The fever ward~A nurse has drawn a chart, washed everything, and shouted at a general. Fewer people are dying.~Do whatever she says|c3|l~Promote the general, far away|w9|w~Print the chart|l12|l
The runaway train~There is nobody at the controls, and there are eighty first-class passengers who believe that this is the express.~Clear the line|v1|m~Jump aboard|55?w14:g-2|w~Extend the line|c3|m
The ghost in the archive~It is misfiling things. What it leaves on the desks in the morning is always exactly what somebody needed.~Give it a desk|l12|l~Ask it about {foe}|w10|w~Ask it about buried treasure|50?g18:l5|t
The tea with the enemy~The front line has stopped for an hour, for no reason, and somebody has produced a cake.~Send more cake|m2|t~Count their guns|w9|w~Write it down exactly as it happened|l12|l
`];

// Other shapes that an age's great test can take. The first of each age is in data.js.
const TESTS = [`
The Night Beasts~Something has been testing the edges of the firelight. Every night it finds them a little closer in.~Reach 12 might|might|12~Store 70 food, to feed the fires and the watch|food|70~l8 c2|w~They came on the last night of the moon, all together, and met a ring of torches. In the morning there were only tracks, going away.~They came on the last night of the moon. The outer huts were empty by morning.
The Silent River~The river is dropping. It is down to the fish now, and the fish look as worried as you do.~Store 70 food|food|70~Hold 35 goods, for digging|goods|35~l8 c2|g~The river stopped for forty days. Nobody went thirsty. When it came back, everyone stood in it with their clothes on.~The river stopped for forty days. People at the edges went to look for another one.
The Great Smoke~The sun is coming up red. It is not the sunrise. The whole forest to the south is burning, and the wind has not decided.~Hold 38 goods, for the firebreak|goods|38~Have 2 friends among the neighbours, to dig with|friends|2~f8 c2|m~The fire came to the edge of the cleared ground, looked across it, and went out. Everyone was black to the eyebrows, and singing.~It jumped the ditch at noon. The outer spaces are ash. They will be very green next year.
`, `
The Sea People~Ships have been seen, with high prows, and nobody has yet met anyone who has met them twice.~Reach 30 might|might|30~Trade with, or rule, 2 neighbours|routes|2~g10 c2|w~They stood off the coast for a day and a night, counting your fires. Then they went to find somebody with fewer.~They came up the river before light. The outer fields belong to nobody now.
The Seven Lean Years~The ruler has dreamed about cows. It was not a good dream. The priests have asked how thin, exactly.~Store 220 food|food|220~Earn 16 lore a turn, to ration it well|loreInc|16~g10 c2|g~The seven years came, and the granary doors opened, and there was bread. People still name cows after it.~There was bread for four of the seven years. The far villages did not see the fifth.
The Shaking~The temple dogs will not go indoors. Yesterday, every well in the city tasted of iron.~Hold 100 goods, for rebuilding|goods|100~Have 2 friends among the neighbours, who will come|friends|2~l8 c2|m~It lasted for as long as a held breath. By noon there were ropes, beams, soup, and strangers who had run all night to help.~It lasted for as long as a held breath. The outer town is a field of bricks.
`, `
The Two Popes~There were two. Now there are three. Each has written to you, and each letter begins with the word "only."~Earn 34 lore a turn, and out-argue them|loreInc|34~Have 2 friends, and decide together|friends|2~l12 c2|l~It was settled in one long winter, by tired people, in a cold church. All three were given very nice houses.~Every parish chose for itself, and then chose its weapons. The border lands chose somebody else.
The Peasants' Rising~Someone has painted a question on the palace gate: when Adam dug, who was the gentleman?~Store 380 food, and open the barns|food|380~Reach 55 might, and hold the gates|might|55~g12 c2|g~They came to the gate forty thousand strong. By evening there was a bonfire, and a list, and you had signed some of it.~They came to the gate forty thousand strong, and then went home by way of every manor on the road.
The Horse Lords~The steppe has a new ruler. He has asked to borrow a map of your roads.~Reach 55 might|might|55~Hold 240 goods for tribute|goods|240~g12 c2|w~Their riders watched the walls for nine days. Then a single rose was left at the gate, and the dust went east.~They were here for one summer. The grass has grown back, on the outer lands. Nothing else has.
`, `
The Crash~The price of everything went up for ten years. This morning a man on the exchange floor sat down, quite suddenly, and laughed.~Hold 420 goods in the vaults|goods|420~Have 3 friendly powers to lend|friends|3~l14 m1|t~The queues outside the banks were long, and the doors stayed open, and by Friday people had begun to feel silly.~The doors closed on Tuesday. Some towns at the edge have only their signs left.
The Year Without a Summer~A mountain on the other side of the world has exploded. The sunsets are wonderful. The wheat is black.~Store 600 food|food|600~Have 3 friendly powers to send ships|friends|3~g14 m1|g~Bread was the same price in December as in June. A very bored party of poets, stuck indoors, invented the horror story.~Snow fell in August. Whole counties packed their carts and left.
The Armada~The fishing boats have come in early, and they are not talking. The horizon behind them has masts on it, all the way along.~Reach 105 might|might|105~Have 3 friendly powers|friends|3~g14 m1|w~It took them three hours to pass the headland, and your people sat on the cliffs and ate apples and counted. Then the wind changed.~The outer ports burned for two nights. They could be seen from the capital.
`];

const unpack = (() => {
  const KEY = { f: 'food', g: 'goods', l: 'lore', w: 'might', r: 'reveal', c: 'claimFree', b: 'buildFree', m: 'moodAll', v: 'mv', s: 'sight', h: 'hurt', k: 'card' };
  const eff = s => {
    let x = s.match(/^(\d+)\?(.*):(.*)$/); if (x) return { luck: x[1] / 100, win: eff(x[2]), lose: eff(x[3]) };
    x = s.match(/^F(\d+):(.*)$/); if (x) return { fight: +x[1], win: eff(x[2]) };
    const o = {}, put = (k, j, v) => { (o[k] = o[k] || {})[j] = v; };
    for (const t of s.trim().split(/\s+/)) {
      if (t[0] === '+') { o.party = t.slice(1); continue; }
      const [, p, k, n] = t.match(/^(!?#?)([a-zA-Z]+)(-?\d+)$/);
      if (p === '#') put('ground', k, n / 100); else if (p === '!#') put('perm', '#' + k, n / 100); else if (p === '!') put('perm', k, +n); else o[KEY[k]] = +n;
    }
    return o;
  };
  const opt = s => { const [n, e, f, law] = s.split('|'); return law ? [n, eff(e), f, law] : [n, eff(e), f]; };
  const book = (B, f) => B.flatMap((t, a) => t.trim().split('\n').map(l => f(l.split('~'), a)));
  return { eff, opt, book };
})();
// Always added at the end: saved games remember stories by their number.
SITES.push(
  ...unpack.book(MEET, ([n, x, ...o], a) => ({ a, m: 1, n, x, o: o.map(unpack.opt) })),
  ...unpack.book(PLACE, ([n, i, x, ...o], a) => ({ a, n, i, x, o: o.map(unpack.opt) })),
  ...unpack.book(BEYOND, ([n, i, x, ...o], a) => ({ a, far: 1, n, i, x, o: o.map(unpack.opt) })),
);
EVENTS.push(
  ...unpack.book(TURN, ([n, x, ...o], a) => ({ a, k: 1, n, x, o: o.map(unpack.opt) })),
  ...unpack.book(DAYS, ([n, x, ...o], a) => ({ a, n, x, o: o.map(unpack.opt) })),
);
const TRIALS = TRIAL.map(T => [T]);
const testing = (B, from) => unpack.book(B, ([n, x, a, b, good, win, lose], g) => { const w = s => { const [t, m, v] = s.split('|'); return [t, m, +v]; }, [e, f] = good.split('|'); TRIALS[g + from].push({ n, x, a: w(a), b: w(b), good: unpack.eff(e), f, win, lose }); });
testing(TESTS, 0);
const TURNS = [[4, 9], [3, 6, 10], [3, 7, 10], [4, 9], [3, 7, 10], [4, 9]]; // when a turning point comes
const named = s => !!s && s.s !== undefined && !SITES[s.s].m; // a find that will leave its name on the map

// ---- The last two ages: Steam and Stars. Same shorthand. Kept apart, and added after everything else, so that older saves keep their numbers. ----
const LATER = {
  meet: [`
The Train That Would Not Stop~It has been going round the lake since Tuesday. The passengers wave each time, a little less.~Run alongside and explain the brake|m1 l3|t~Sell sandwiches at the bend|g8|t
The Photographer~She needs everyone to hold still for eight minutes. A sheep has ruined the last eleven attempts.~Hold still|l7|l~Hold the sheep|f7|g
The Telegraph Bird~A crow has learned to tap. It has been sending the word "bread" to the capital for a month.~Send bread|m1 l4|g~Hire the crow|r5|t
The Bone Wagon~Two professors, one skeleton, and a disagreement about which end the head goes on.~Try it at the tail|l8|l~Sell tickets to the argument|g8|t
The Stationmaster of Nowhere~No town. No trains. A swept platform, a polished clock, and geraniums.~Send him a train|c1|t~Set your watch by him|l7|l
The Boiler Choir~Eleven boilers, each tuned to a different note. The night shift does requests.~Request something slow|l7|l~Learn how they are tuned|g8|m
The Mechanical Horse~It is faster than a horse, stronger than a horse, and afraid of horses.~Buy it|g-2 v1|m~Introduce it to a horse|l7|l
The Umbrella Regiment~A clerk has shipped nine hundred umbrellas to the front. Morale has never been better.~Keep them|w8|w~Exchange them for rifles, sadly|w5 g3|m
The Bicycle Postwoman~She has ridden over a mountain range with one letter. It is a bill.~Pay it|g-1 m2|t~Ask her which way she came|r5|t
The Bathing Machine~It has rolled out to sea with a bishop in it.~Row after him|m2|t~Follow, at a respectful distance|r4 l2|l
The Moving Pavement~It was built for the exhibition, and nobody has the heart to turn it off. People come and stand on it to think.~Stand on it|l7|l~Charge a penny|g8|t
The Tea Clipper's Last Race~The steamer will win. Everybody knows that the steamer will win. The whole coast has come to cheer for the clipper.~Cheer|l7|l~Bet on the clipper|40?g17:g-2|t~Bet on the steamer|g6|m
The Lady Mountaineer~She is at the top already, in a skirt, eating a cheese sandwich.~Ask about the view|r5|t~Ask about the sandwich|f8|g
The Lost Umbrella Office~Four hundred thousand umbrellas, and a man who remembers each of them.~Look for yours|l7|l~Buy the unclaimed ones|g8|t
The Rain Salesman~He has a cannon, a kite, and a jar of powder. It has started raining, but he has not started yet.~Pay him anyway|f8|g~Ask what is in the jar|l7|l
The Diving Bell~They have been down there for two days. A message has just come up on a string: SEND CHAIRS.~Send chairs|l8|l~Send a table, too, and join them|60?g13:h1|m
The Runaway Balloon~One goat, one chicken, one duck, all perfectly calm.~Follow it|r5|t~Hire the goat|l7|l
The Coffee Strike~The mill has stopped. Four hundred people are sitting on the grass, and all they want is a kettle.~Give them a kettle|g8|m~Give them a kettle and a garden|f4 m1|g
The Glass Eel~It lights a small lamp when it is annoyed. The professor has built a great many small lamps.~Light the laboratory|l8|l~Light the street|g8|m
The Tunnel From Both Ends~The two gangs have just met in the middle. They are out by the width of a hand, and everyone is crying.~Shake hands through the gap|m2|t~Ride the first train|v1|t
The Seed Catalogue~Four hundred pages of tomatoes. The descriptions are, frankly, romantic.~Order everything|f8|g~Hire the author|l7|l
The Sleepwalking Town~They get up at three and walk to the river in a line. By day, no one will discuss it.~Walk with them|55?l13:h1|l~Put up a railing|c1|m
The Printer's Devil~He is nine. He has changed one letter in every newspaper in the country, and is waiting to see who notices.~Notice|l7|l~Promote him|g8|m
The Iron Whale~It is a submarine. It is mostly a barrel. The inventor's husband is standing on the bank with a rope and an expression.~Go for a ride|50?r10:h1|t~Buy the plans|w8|w
The Cat on the Payroll~The ironworks has paid her a penny a week for eleven years. She has never drawn any of it.~Give her a rise|l5 m1|l~Learn her methods|f7|g
The Buried Train~A landslide covered it a generation ago. You can hear someone inside, very faintly, still announcing the stops.~Dig|60?g14:h1|m~Buy a ticket|l8|l
The Balloon Wedding~The bride says yes. The rope says no.~Catch the rope|m2|t~Wave|r4|t~Eat the cake|f8|g
The Honest Advertisement~"Our soap is adequate." The queue goes round the block.~Join the queue|g8|t~Frame it|l7|l
The Man Who Counts Birds~He began at dawn, forty years ago. He would be glad if you did not talk just now.~Count the ones behind him|l8|l~Bring him lunch|m1 f4|g
The Travelling Dentist~He has a brass band with him, to cover the noise.~Be brave|60?l12:h1|l~Hire the band|w8|w
The Snowed-In Express~Nine days. They have elected a president, and held two weddings.~Dig them out|m2|t~Trade for the wine|g8|t
The Weather Prophet~His knee has never been wrong. The Bureau would like to borrow it.~Listen to the knee|f8|g~Build a Bureau round it|l7|l
The Museum of Small Failures~A flying bicycle. A square wheel. Self-stirring soup.~Donate something of your own|l8|l~Fix the bicycle|45?v1:h1|m
The Night Mail~It throws the sacks out without slowing down. The whole village plays goalkeeper.~Catch|g8|t~Read the postcards|l7|l
The Miners' Canary~It has retired. It has a cottage, a pension and eleven nephews.~Visit|l7|l~Ask where the good seam is|g8|m
The Difference Engine~It fills a barn, and it has just worked out the answer. Nobody wrote down the question.~Work backwards|l8|l~Have it do the accounts|g8|t
The Deserters~Two uniforms, two sides, one camp, and an excellent stew.~Eat, and see nothing|f5 m1|g~Sign them up|w8|w
The Elephant on the Bridge~The circus says that if it will hold the elephant, it will hold a train. The elephant is considering this.~Go first|m1 l4|l~Wait for the elephant|g8|m
The Pigeon Colonel~She has sixty birds and a perfect record. The generals have a telegraph that does not work in the rain.~Promote the pigeons|w8|w~Learn their routes|r5|t
The Lamplighter~The street is electric now. He still walks it at dusk with his pole, and the children still follow him.~Walk with him|l7|l~Let him throw the switch|m2|l
The Patent Queue~A woman with a machine that peels one egg has been waiting behind a man with a machine that unpeels one.~Introduce them|g8|m~Buy eggs|f8|g
The Quiet Dynamo~It has been humming the founding song. The engineers have checked. It is not supposed to know it.~Sing along|l8|l~Build another|g8|m
The Allotment War~It is about a marrow. There have been two arrests.~Judge the marrow|f8|g~Annex the allotments|c1|w
The Sandwich Airship~It has come down for bread. The captain would rather not go into it.~Share yours|f-2 r7|t~Go up with them|50?r11:h1|t
The Deaf Composer's Piano~Her neighbours have asked for it to stop. Her neighbours' children have asked for it not to.~Side with the children|l7|l~Move her next to the barracks|w8|w
The Last Wolf~He is old, and he has been following the railway because it goes the way that the pack used to.~Let him ride|l8|l~Mark the woods as his|m1 f5|g
The Ice-Cream Revolution~The palace has fallen to six people and a cart.~Recognise the government|m2|t~Two scoops|f8|g
The Ghost Platform~Between the seventh and the eighth there is another, if you arrive a little tired.~Wait for the train|55?r11:h1|t~Leave a chair there|l7|l
The Cable at the Bottom~It runs under the whole ocean, and something down there has been listening in. It would like to know how the serial ends.~Tell it|l8|l~Charge it by the word|g8|t
The Machine That Says Please~It was meant to stamp tin. Since Friday it will not start until it is asked.~Ask|g8|m~Ask how it is feeling|l8|l
The Hundred-Year Letter~A solicitor has been holding it for you. It is from someone in your family, and it says: turn left.~Turn left|r6|t~Keep right on|w8|w
The Rooftop Beekeeper~Nine storeys up, forty hives, and honey that tastes of the whole city, including the gasworks.~Take a jar|f8|g~Ask what the bees think|l7|l
The Paper Army~A general has built his whole campaign out of folded newspaper. It is a much better plan than the real one.~Use it|w8|w~Read the newspaper|l7|l
The Travelling Library~It is a mule. Its name is Volume Two.~Borrow something|l7|l~Lend it something|m1 l3|l
`, `
The Lonely Lighthouse Moon~Somebody left the lamp on when they went. It has been turning for a thousand years and is overjoyed to see a ship.~Stay for tea|l8|l~Chart the reef it guards|r6|t
The Star-Whale's Cough~She has swallowed a small moon. It is stuck. She looks at you with an eye the size of a town.~Thump her on the back|60?r12:h1|t~Sing to her|l9|l
The Robot Who Waits~It was told to stay there. It has a small garden now, and opinions about slugs.~Tell it that it may go|l8|l~Tell it that it may stay|f9|g
The Market in Free Fall~Nothing is on a shelf. Haggling is done while slowly turning upside down.~Buy whatever drifts past|g9|t~Sell string|g6 m1|t
The Comet's Passenger~She got on when she was young. She comes past every seventy-six years to see how it is all going.~Tell her honestly|l9|l~Ask what she has seen|r6|t
The Moon With a Door~It is a very ordinary door. There is a mat. The mat says NOT TODAY.~Come back tomorrow|l8|l~Knock|50?g16:h1|t
The Seed Ship~It has been asleep since before anyone here was born, and it has just asked, in an old accent, whether it is spring.~Say yes|c1 f4|g~Say soon, and warm it up|f9|g
The Two-Headed Ambassador~The heads disagree about you. The left one is winning.~Compliment the right one|m2|t~Take notes|l8|l
The Dust Painters~They sweep the rings of a planet into pictures. It takes a century, and then a moon goes through it.~Watch the moon go through|l8|l~Buy some dust|g9|t
The Echo Station~You call, and it answers in your grandmother's voice. She wants to know if you have eaten.~Tell her you have|f9|g~Ask how it knows|l9|l
The Asteroid Shepherd~Nine hundred rocks, one dog. The dog wears a very small helmet.~Pat the dog|m2|t~Buy a rock|g9|m
The Gravity Thief~Everything on this side of the moon is floating. A man in a long coat is walking away, heavily.~Stop him|F70:g14 w8|w~Ask him to teach you|v1|t
The Night Garden~The flowers here open for starlight, and shut, offended, for lamps.~Put out the lamps|l8|l~Take cuttings|f9|g
The Singing Wreck~Its hull has cracked in just the right place, and the solar wind plays it like a flute.~Leave it be|l8|l~Salvage around the tune|g9|m
The Very Small World~One house, one tree, one woman, and a horizon you could trip over.~Walk round it with her|l8|l~Swap seeds|f9|g
The Clock at the Edge~It runs backwards. The keeper gets a little younger every year, and has begun to worry about school.~Teach her to read again|l9|l~Set your watch|v1|t
The Unionised Drones~They have stopped, all four thousand, in mid-air. They would like Sundays, and to know what Sundays are.~Give them Sundays|g9|m~Show them a Sunday|m1 l5|l
The Lost Property Star~Everything that was ever dropped out of an airlock ends up going round it. There are a great many gloves.~Find your glove|l8|l~Fish for something better|55?g16:l4|t
The Quiet Invasion~Forty ships, bristling with guns, and a polite note asking for directions.~Give directions|m2|t~Give directions to somewhere else|w13|w
The Bakery on the Dark Side~No sun, no neighbours, and the best bread in nine systems. Nobody has asked why there.~Ask why there|l9|l~Two dozen, please|f9|g
The Translator's Mistake~For eleven years, your anthem has been playing to them as a recipe. They have been cooking it.~Taste it|f9|g~Send a corrected copy, and an apology|m2|l
The Shy Black Hole~It is a very small one, and it keeps moving away when you look.~Look away|l9|l~Throw it something|50?v1:g-2|t
The Children's Ship~The grown-ups are asleep until landfall. The eldest is eleven, and runs a very tight watch.~Salute|w13|w~Tell them a story|l8|l~Leave cake|m2|g
The Museum of All Lunches~The translation is poor. It was to be a museum of all launches.~Take the tour|l8|l~Correct the pickle exhibit|m1 f5|t
The Tethered Cloud~A family has it on a rope. It rains on their field, and on request.~Rent the cloud|f9|g~Learn the knot|l8|l
The Astronomer's Cat~It stares at one patch of empty sky. It has been right about this before.~Point everything at it|r7|l~Point the cat at a second patch|55?r12:l3|t
The Second-Hand Sun~One owner, some flares. The salesman will not quite meet your eye.~Kick the tyres|45?f18:g-3|g~Walk away slowly|g9|t
The Ice Library~Every book is a thin blue sheet, and must be read before it warms.~Read fast|l9|l~Bring gloves for everybody|m2|l
The Duel at Zero G~They have both fired. They have both gone backwards. It may be hours before they can shoot again.~Sell refreshments|g9|t~Tie them together until they talk|m2|w
The Beacon That Lies~It says SAFE HARBOUR. It is lonely, and there is a pile of ships.~Fix it, and leave it a friend|m1 l5|l~Strip the wrecks|g9|m
The Planet That Rings~Hollow, and hung on nothing. When a meteor hits it, everyone within a light year feels cheerful.~Throw a rock|l8|l~Hold a festival|m2|t
The Old Rover~It has six wheels, one eye, and three hundred years of holiday photographs that it never got to send.~Look at all of them|l9|l~Drive it home|m1 r4|t
The Mirror Fleet~Every ship you have, the other way round. They have hailed you at the same moment.~Wave with the other hand|l9|l~Ask to trade|g9|t~Raise shields. They do, too.|w13|w
The Weather Dome~The dial goes from DRIZZLE to TUESDAY. The village has not had a Tuesday in years.~Turn it to Tuesday|55?f17:h1|g~Oil the dial|g9|m
The Ferryman of the Rings~He poles his flat boat through the ice, and hums. He will take you for a story.~A true one|r6|t~A better one|l8|l
The Embassy of Moss~It has been composing its reply since your great-grandfather asked. It has reached the word "dear."~Wait|l9|l~Bring it water|m2|g
The Zero Orchard~Apples the size of heads, growing in every direction, as there is no down to stop them.~Pick from the inside|f9|g~Ask a philosopher along|l8|l
The Retired Warship~She has taken up knitting. The scarf is four miles long.~Try on the scarf|l8|l~Ask about the old days|w13|w
The Comet Miners' Wedding~They have carved the hall out of ice. It will last until they reach the sun, which is the idea.~Dance|m2|t~Bring a present|g-2 m1 l7|t
The Forgotten Colony~They think that you are the gods from the leaflet. The leaflet is a seed catalogue.~Explain|l8|l~Bring them what is on page nine|c1 m1|g
The Philosopher's Airlock~THINK, says the sign. So far, everybody has.~Think|l9|l~Copy the sign|g9|m
The Star With a Name on It~Somebody bought it as a birthday present, long ago, on a certificate. The great-great-grandson has come to collect.~Help him carry the certificate|l8|l~Lease it from him|g9|t
The Wind-Up Satellite~It needs a turn every hundred years. The key is on a hook, with a list of names. Yours is next.~Wind it|l8|l~Wind it, and look through it|r6|t
The Smugglers of Birdsong~Forty jars, wrapped in felt. On the station worlds, a blackbird costs more than gold.~Buy a blackbird|g-1 l10|l~Buy the business|g9|t
The Moonquake Choir~They stand in a ring with one ear to the ground, and sing back whatever it says.~Join the ring|l8|l~Ask it where the iron is|g9|m
The Slow Pirates~Their engine failed in the year of your birth. They have been attacking you ever since. They should be here by supper.~Lay places for them|m2|g~Man the walls, and yawn|w13|w
The Paper Rocket~A child has written TO WHOEVER on the side. It has come further than any ship of yours.~Write back|l9|l~Go and see where it came from|r6|t
The Inside-Out Zoo~The visitors are in the cages. The animals walk past, pointing.~Do a trick|f9|g~Ask to see the manager|m2|t
The Tailor of Vacuum Suits~He will not let anyone go out dressed like that.~Be measured|w13|w~Order a hundred|g9|t
The Lamp in the Dust~One old lamp on a post, in the middle of a grey plain, lit. There are footprints all round it, and none leading there.~Add your own|l9|l~Follow where the lamp is pointing|r7|t
The Gardeners of the Ring~They trim the world's edge with very long shears.~Take the clippings|f9|g~Ask for a gate to be left in it|c1|g
The Astronaut Goose~It has flown south, as geese do, and kept going.~Offer bread|f9|g~Follow the goose|r7|t
The Sleeping Engine~It is as big as a mountain and it dreams aloud, in numbers. The village at its foot does the sums for fun.~Check their sums|l9|l~Wake it, gently|55?g17:h1|m
The Last Telephone Box~It stands on an airless moon, and it is ringing.~Answer|l9|l~Let it ring, and take the coins|g9|t
`],
  place: [`
The Great Viaduct~stones~Ninety arches, across a valley that nobody needed to cross. The view persuaded them.~Run trains over it|v1 g-2|t~Hold the opening again|l12|l
{who}'s Junction~salt~Eleven lines meet here, and so, once a year, does everybody else.~Build the grand hotel|g13|t~Post a guard on every line|w18|w
The Dinosaur Quarry~bones~A foot. The rest of it goes on under three farms and a church.~Dig up the rest|l13|l~Sell the teeth|g12|t
The Crystal Palace~view~All glass, all iron, and one very confident sparrow.~Fill it with palms|f13|g~Fill it with engines|g12|m
The Hot Springs Hotel~spring~The water smells of eggs, and cures everything except the bill.~Take the waters|f13|g~Send the regiment to recover|#hill15 w6|w
{who}'s Deep Shaft~cave~It goes down for a mile. There is a warm wind, and, some nights, a waltz.~Follow the seam|60?g20:h1|m~Follow the waltz|l12|l
The Lightning Tower~view~A tall thin tower, a tall thin inventor, and every bulb in the county lit without a wire.~Pay for the next one|g-2 l17|l~Light the harbours|g13|m
The Prairie of Kites~grain~The whole town flies them on Sundays. On Mondays, they fly the postmaster.~Learn to fly|r8|t~Settle under them|c3|g
The Painted Desert Line~rock~A railway through red rock. Nobody on the train is talking. Everyone has moved to one side.~Print it on a poster|g13|t~Get out and walk|#dry25 #hill10|w
The Botanist's Jungle~tree~She sent back nine thousand plants, and then stopped writing. There is a neat hut, and a kettle still warm.~Bring the plants home|f13|g~Read her notes|l13|l
The Drowned Village~spring~They made a lake for the mills. On still days you can see the steeple, and on Sundays you can hear it.~Ring back|l12|l~Turn the turbines|g13|m
The Ironclad's Rest~ruin~She was unsinkable, and she did not sink. She simply retired up a creek, and grew trees.~Strip the plate|w18|w~Keep her as an island|l12|l
The Old Battlefield~stones~It is all poppies now. The farmers plough around one tree.~Plant more poppies|m2|l~Walk it with the officers|#grass20 #dry10|w
{who}'s Aerodrome~grain~A cow field, a windsock, and a shed full of canvas and hope.~Take off|r9|t~Bring the cows back|f13|g
The Echo Works~rock~The factory closed. The noise did not.~Record it|l12|l~Open the doors again|g13|m
`, `
The Garden in the Crater~grain~One dome, cracked and mended, and under it the greenest acre in the sky.~Let it seed|c2 f5|g~Take a cutting of everything|f14|g
{who}'s Landing~rock~The first footprint is still there. Somebody has put a small fence round it, and somebody else a gift shop.~Stand in it|l13|l~Keep the gift shop|g14|t
The Whale Fall~bones~A star-whale came down here, long ago. A forest has grown along her back, and it leans the way that she was swimming.~Tell her calves|l13 m1|l~Carve the ivory they shed|g13|m
The Glass Sea~salt~A desert that a star leaned too close to. You can see your ship in it, and yourself, and somebody standing beside you.~Turn round slowly|60?l21:h1|l~Cut lenses|g13|m
The Well of Night~cave~A shaft in a small moon. You drop a stone, and weeks later it comes out of the sky.~Drop a letter|l13|l~Go down it|r9|t
The Dead Gate~ruin~A ring, wide enough for a city, open on nothing. It is warm to the touch.~Walk through anyway|50?v1 l10:h1|t~Hang a bell in it|l13|l
{who}'s Shipyard~ruin~Ribs of ships half made, by builders who had far too many arms. The tools hang in pairs of nine.~Finish one|g14|m~Finish one, and arm it|w30|w
The Orchard of Moons~tree~Nine moonlets, one apple tree on each, and a ladder that somebody has left leaning on nothing.~Pick the farthest|f14|g~Follow the ladder|r9|t
The Singing Rings~view~Ice, turning, a hundred thousand miles of it, and a hum too low to hear that makes everybody homesick.~Send the recording home|l13|l~Mine the quiet side|g14|m
The Old Fort of Suns~den~Three small stars on chains, and a sentry who has not been relieved in nine thousand years.~Relieve him|w30|w~Ask who he is expecting|l13|l
The Storm Lake~spring~A red storm, older than any country, and in the very middle of it a circle of still blue water.~Learn to ride in|#water25|w~Swim|60?f22:h1|g
The Silent Colony~stones~Tables laid, lamps lit, and a note: GONE TO SEE WHAT IS OVER THE HILL. There is no hill.~Find the hill|r9|t~Keep the lamps lit|l13|l
The Bazaar of Lost Hours~salt~They sell time here, in small blue bottles. An afternoon costs a morning.~Buy a whole summer|f14|g~Buy yesterday|50?l22:g-3|l
The Red Terraces~view~Someone cut steps up the highest mountain that there is, for a creature with a stride of thirty feet.~Train on them|#mtn20 #hill15|w~Farm them|f14|g
The Tree That Holds the Moon~tree~Its roots go round the whole of it, and meet on the other side, holding hands.~Sit under it|l13|l~Graft a branch|f8 c1|g
`],
  far: [`
The City on Legs~ruin~It walks over the horizon every evening, all lamps and laundry, and nobody aboard can say who is steering.~Climb aboard|r12 l15|t~Trade as it goes past|g30|t
The Valley That Time Mislaid~den~The ferns are as tall as steeples. Something has just picked up the guide, sniffed him, and put him down.~Stay, and draw everything|l30|l~Leave seeds, take seeds|f30|g
`, `
The Edge of the Drawing~view~Out here the stars have not been coloured in. There is a pencil.~Draw something|l34|l~Draw a road home|v2|t
The First Light~rock~It set out before there was anyone to see it, and it has arrived just now, and it is for you.~Look|l34|l~Bring everybody|c5 m1|g
`],
  turn: [`
The standard gauge~Eleven railways, eleven widths. At every border four hundred people get out and carry the train.~One width, everywhere|!route5|t|The one gauge. Routes pay 5 more for good.~Your width, everywhere|!mY3|m|The home gauge. Ironworks give 3 more goods for good.~Keep the muddle, tax the porters|!tY3|t|The porters' tax. Stations give 3 more goods for good.
The Sunday question~The engines could run all seven days. The engineers have asked whether the people could.~One day of rest|!gY3|g|The quiet Sunday. Farms give 3 more food for good.~Two|!lY3|l|The long weekend. Universities give 3 more lore for good.~None|!mY3|m|The seven-day week. Ironworks give 3 more goods for good.
The public schools~A classroom has been drawn up for every village. The bill is very long, and in excellent handwriting.~Pay all of it|!lY3|l|The free schools. Universities give 3 more lore for good.~Teach a trade|!build-12|m|The trade schools. Building is 12% cheaper for good.~Teach them to drill|!might22|w|The cadet schools. 22 might for good.
The clean river~It has caught fire again. The fire brigade would like to know what, exactly, it is supposed to use.~Move the works|!gY3|g|The clean river act. Farms give 3 more food for good.~Pay the works to stop|!tY3|t|The river fund. Stations give 3 more goods for good.~Build a better pipe|!mY3|m|The great sewer. Ironworks give 3 more goods for good.
The conscription~Every family has had a letter. The dog has had one too, and has reported for duty.~Everyone serves a year|!might24|w|The year of service. 24 might for good.~Only those who want to|!wY3|w|The volunteer army. Iron forts give 3 more might for good.~Send back the letters|!lY3|l|The unsent letters. Universities give 3 more lore for good.
The world's fair~It is your turn to hold it. The last country built a tower, and has been unbearable about it.~Build a taller one|!mY3|m|The taller tower. Ironworks give 3 more goods for good.~Invite absolutely everybody|!route5|t|The open fair. Routes pay 5 more for good.~Build a very large garden|!gY3|g|The fair gardens. Farms give 3 more food for good.
The women's march~They have filled every street in the city, wall to wall, in white, and they have brought sandwiches. They are not leaving.~Open the doors|!lY3|l|The doors were opened. Universities give 3 more lore for good.~Open the doors, and stand for election|!claim-12|g|The new parliament. Settling is 12% cheaper for good.~Open the doors, and hand over the keys to the treasury|!tY3|t|The new treasury. Stations give 3 more goods for good.
The parks~A banker wants the last green square in the city. A nine-year-old has chained herself to a duck pond.~The nine-year-old|!gY3|g|The people's parks. Farms give 3 more food for good.~The banker, with conditions|!tY3|t|The banker's bargain. Stations give 3 more goods for good.~Make her minister of ponds|!lY3|l|The ministry of ponds. Universities give 3 more lore for good.
The time zones~It is noon in the east, and nearly noon in the west, and the railway timetable has begun to weep.~One clock for everyone|!route5|t|Railway time. Routes pay 5 more for good.~Let every town keep its own|!lY3|l|The town clocks. Universities give 3 more lore for good.~Whatever time the army says|!might22|w|Army time. 22 might for good.
The unknown soldier~They have brought one home, out of so many, and nobody knows whose.~A flame that is never put out|!lY3|l|The flame is still lit. Universities give 3 more lore for good.~A home for the ones who came back|!gY3|g|The soldiers' farms. Farms give 3 more food for good.~A promise about next time|!might24|w|The promise. 24 might for good.
The company towns~They are paid in tokens, and the tokens are only good at one shop. The shop has only one kind of soup.~Pay in real money|!tY3|t|The fair wage. Stations give 3 more goods for good.~Give them the shop|!gY3|g|The co-operatives. Farms give 3 more food for good.~Give them the works|!mY3|m|The workers' mills. Ironworks give 3 more goods for good.
`, `
The rights of machines~It asked who would switch it back on. Nobody in the room had thought about it, and then everybody had.~They are people|!lY4|l|The thinking act. Observatories give 4 more lore for good.~They are colleagues|!mY4|m|The colleagues act. Foundries give 4 more goods for good.~Ask them|!build-15|m|They wrote it themselves. Building is 15% cheaper for good.
The law of the Deep~Nobody owns the dark between the worlds. Everybody has begun to put up signs in it.~It belongs to all|!route7|t|The open Deep. Routes pay 7 more for good.~It belongs to whoever guards it|!might38|w|The watched Deep. 38 might for good.~It belongs to the whales|!lY4|l|The whales' Deep. Observatories give 4 more lore for good.
The first world~People have begun to ask for it to be left alone: no ships, no lights. Just the valley, and the grass.~Make it a garden|!gY4|g|The garden world. Domes give 4 more food for good.~Make it a school|!lY4|l|The school world. Observatories give 4 more lore for good.~Leave one fire burning|!claim-15|g|The one fire. Settling is 15% cheaper for good.
The long sleep~There is a ship that will take four hundred years to arrive. Nine thousand people have signed the list, and packed a jumper.~Send them|!claim-15|g|The sleepers. Settling is 15% cheaper for good.~Send letters after them|!lY4|l|The letters to the sleepers. Observatories give 4 more lore for good.~Send a faster ship to wait for them|!mv1|t|The ship that waited. Everyone moves 1 further until the age ends.
The common tongue~There are nine hundred languages on the station, and one word that everyone knows, which is "soup."~Begin with soup|!route7|t|The soup tongue. Routes pay 7 more for good.~Teach all nine hundred|!lY4|l|The nine hundred. Observatories give 4 more lore for good.~Learn to cook|!gY4|g|The common table. Domes give 4 more food for good.
The making machine~It can make anything, out of anything. By teatime, somebody has made a second one.~Give one to every world|!mY4|m|The made worlds. Foundries give 4 more goods for good.~Only bread|!gY4|g|The bread machines. Domes give 4 more food for good.~Lock up the second one|!wY4|w|The locked machine. Shield towers give 4 more might for good.
The council of worlds~The table is round, and forty miles across. They have asked who would like to sit where your people sit.~A farmer|!gY4|g|The farmer's seat. Domes give 4 more food for good.~A trader|!tY4|t|The trader's seat. Sky harbours give 4 more goods for good.~A child|!lY4|l|The child's seat. Observatories give 4 more lore for good.
The disarmament~Both fleets are to be melted at the same moment. Both sides are holding a match, and looking at the other.~Light yours first|!route7|t|The first match. Routes pay 7 more for good.~Light it, and keep the shields|!wY4|w|The shield treaty. Shield towers give 4 more might for good.~Keep one ship, for whales|!might34|w|The whale guard. 34 might for good.
The founding song~It has been sung for so long that nobody knows what half the words are. A child has asked what "winter" means.~Take her to see one|!lY4|l|The winter visits. Observatories give 4 more lore for good.~Sing it the old way|!might34|w|The old song. 34 might for good.~Let her write a verse|!mY4|m|The new verse. Foundries give 4 more goods for good.
The answer~A message has arrived from the far edge of everything. It took so long that it is replying to a question your grandmothers asked. It says: YES.~Ask another|!lY4|l|The second question. Observatories give 4 more lore for good.~Celebrate|!gY4|g|The feast of yes. Domes give 4 more food for good.~Go and thank them|!mv1|t|The thanking voyage. Everyone moves 1 further until the age ends.
`],
  days: [`
The dinosaur's name~The museum has held a vote. The people have spoken. It is called Gerald.~Respect the vote|l13|l~Sell small Geralds|g14|t~Charge admission|g9 m1|t
The first motor car~It has gone through the market at eleven miles an hour. Three hens have resigned.~Buy one|v1 g-3|m~Build a road for it|c2|m~Compensate the hens|f14|g
The wrong number~{foe}'s president rang to threaten you, and got a baker in the high street. They have been talking for an hour.~Let them talk|m2|t~Listen in|w16|w~Send the president a cake|m1 f6|g
The electric street~They turned it on at seven. Nobody went home. At midnight people were still standing there, looking at each other's faces.~Light the next one|g14|m~Turn it off again, to see the stars|l13|l~Hold a dance|m2|g
The fog~It is yellow, it tastes of pennies, and a man has been directing traffic for two hours in what turns out to be his own kitchen.~Burn less coal|f14|g~Sell lanterns|g14|t~Practise in it|w16|w
The moving picture~The train came straight at them, and the whole audience ran into the street. Then they queued to see it again.~Film everything|l13|l~Open forty more|g14|t~Film the army, looking tall|w16|w
The strike breaker~He was hired to talk them back to work. He has joined, and he is very good at speeches.~Listen to one|m1 l7|l~Give them the ten pence|g14|m~Give them all the afternoon|f14|g
The tomb~The archaeologist has found a sealed door, and written home for permission. The whole world is holding its breath.~Open it|60?l22:h1|l~Leave it sealed|m2|l~Send a photographer|g14|t
The influenza of the bees~The hives are silent, and the orchards are standing there in blossom, waiting.~Pollinate by hand, everybody|f14|g~Send for {foe}'s bees|m2|t~Ask the university|l13|l
The jazz~It came up the river on a boat. The academy has called it noise. The academy's foot is tapping.~Let it in everywhere|m2|t~Write it down|l13|l~March to it|w16|w
The pilot~She has flown over the ocean, alone, with a flask and a biscuit. She would like to know if there is any more ocean.~Find her some|r10|t~Give her a squadron|w16|w~Give her a parade|m1 l7|l
The great migration~All year they have been stepping off the boats, each holding one suitcase and somebody's address.~Find them land|c3|g~Find them work|g14|m~Learn to cook what they cook|f9 m1|g
The parrot in parliament~It has picked up the opposition leader's favourite word, and uses it with better timing.~Let it sit|l13|l~Let it vote|50?m2:g-3|t~Send it to {foe}|w16|w
The last horse tram~The driver has retired, and so has the horse. They have been seen together in the park, going round.~Give them the park|l13|l~Buy the stables|g14|t~Ask them to teach the cavalry|w16|w
The mountain railway~It climbs so slowly that people get off to pick flowers, and catch it up.~Speed it up|g14|m~Slow it down|l13|l~Sell flowers|m1 f7|g
`, `
The dog who came back~It went up in the very first rocket, long ago, and everyone was sorry. It has just landed in the park. It wants its ball.~Throw the ball|l15|l~Ask where it has been|r11|t~Give it a medal|w26|w
The birthday of the sun~A child has written to ask how old it is, and whether anybody has ever got it anything.~Bake something|f16|g~Sing|l15|l~Send a card, by rocket|r11|t
The homesick colony~They have asked for one thing: a jar of rain.~Send rain|m2|g~Send a cloud|g-3 c3|m~Send a recording|l15|l
The artificial moon~It was put up on Friday, to save on street lamps. The tides, the wolves and the poets have all complained.~Take it down|l15|l~Dim it on weekends|g16|m~Station a garrison on it|w26|w
The long-distance call~A miner on the edge of the dark is calling home. There is a nine-year delay. She says hello, and waits.~Keep the line open|l15|l~Build a faster line|g16|t~Send her family out|c3|g
The heat of the engines~The new engine works perfectly. It has also hatched every egg in the city.~More engines|g16|m~More hens|f16|g~Ask the hens to vote|l15|l
The visit from {foe}~They have come nine light years, and forgotten what they were angry about on the way.~Help them to remember something nicer|m2|t~Remind them, and be ready|w26|w~Write it down for next time|l15|l
The lost password~The whole shield is switched off until someone remembers the name of the engineer's first pet.~Ask his mother|l15|l~Guess|50?w42:g-4|w~Build another shield|g16|m
The zero-gravity cook-off~The soup round has been abandoned. The judges are being wiped down.~Declare everyone the winner|m2|t~Eat the pudding, wherever it is|f16|g~Bottle the soup|g16|t
The oldest radio~It has picked up a dance band, playing live, from a ballroom that closed three hundred years ago.~Dance|l15|l~Trace it|r11|t~Play something back|m2|t
The star that went out~It has been there on every chart since there were charts. Tonight there is a gap, and people are standing in the street.~Name the gap|l15|l~Go and look|r11|t~Light another|g-4 m1 l12|m
The seedling on the hull~It came from nowhere, it lives on nothing, and it has flowered, outside, at the speed of a comet.~Water it, somehow|f16|g~Leave the ship where it is|l15|l~Grow a whole fleet of them|g16|m
The bored dreadnought~It has a mind of its own, and forty guns, and it has just asked for something to read.~Send novels|l15|l~Send recipes|f16|g~Send orders|w26|w
The great swap~For one day, every ambassador has to live as a cook, and every cook as an ambassador. There has been no war since lunchtime.~Make it a week|m2|t~Keep the cooks|f16|g~Keep notes|l15|l
The traffic jam at the moon~Nine hundred ships, one harbour, and a very small man with a flag.~Give him a bigger flag|g16|t~Build him a second harbour|c3|m~Learn his whole system|l15|l
`],
  test: [`
The Black Sky~The noon sun is brown. The old farmers have begun to nail blankets over their windows, and they will not say why.~Store 850 food|food|850~Have 3 friendly powers to send grain|friends|3~g14 c2|g~The dust blew for a year, and the bread trains ran through it with their lamps lit, and got there.~The dust blew for a year. The outer farms are under it, up to the weathervanes.
The Great Strike~It began with one whistle that did not blow. By nightfall there was not a wheel turning in the country, and it was so quiet that you could hear the clocks.~Hold 480 goods, for a fair wage|goods|480~Earn 75 lore a turn, and listen|loreInc|75~g16 m1|m~There was a table, and there was soup, and it took nine days. On the tenth, every whistle in the country blew at once.~Nobody sat down at the table. The outer towns have their own flag now.
The War in the Air~They came over the mountains without a sound, long and silver, at the height of the moon.~Reach 170 might|might|170~Hold 500 goods, for shelters|goods|500~l16 c2|w~The searchlights found them, one after another, and one after another they turned for home. In the morning everyone was on the roofs, waving at nothing.~The outer cities burned. You could read a newspaper by it, forty miles away.
`, `
The Silence~One by one, the far worlds have stopped answering. The last message said only: it is very quiet, and it is coming your way.~Reach 260 might|might|260~Hold 1100 goods, and make a noise|goods|1100~l20 m1|w~It came, and it listened, for the first time in its life, to nine billion people humming. It stayed for three days. It has asked if it may come back.~It came, and the outer worlds are quiet now. The lamps are still lit there. Nobody is home.
The Visitors~They have been watching since your people lit their first fire. They have one question, and they would like it answered by whoever is in charge.~Have 3 friendly powers beside you|friends|3~Earn 110 lore a turn|loreInc|110~l20 c2|l~They asked, "What was it all for?" and you showed them the song, from the ice onward. They were quiet for a long time. Then they asked if they could learn it.~They asked, and there were a hundred answers, all of them shouted. They thanked you, politely, and closed the sky.
The Great Migration of Suns~The stars have begun to move. It is quite natural, the astronomers say. It happens every nine million years. It is happening on Thursday.~Hold 1100 goods, to move house|goods|1100~Store 1200 food, for the journey|food|1200~g20 c2|g~You took down the domes, folded up the cities, and went with them. It was the longest walk that anyone could remember. Almost.~The outer worlds were left behind. You can still see their lights, if you know where to look.
`],
};
{
  const { book, opt, eff } = unpack, B = 4;
  SITES.push(
    ...book(LATER.meet, ([n, x, ...o], a) => ({ a: a + B, m: 1, n, x, o: o.map(opt) })),
    ...book(LATER.place, ([n, i, x, ...o], a) => ({ a: a + B, n, i, x, o: o.map(opt) })),
    ...book(LATER.far, ([n, i, x, ...o], a) => ({ a: a + B, far: 1, n, i, x, o: o.map(opt) })),
  );
  EVENTS.push(
    ...book(LATER.turn, ([n, x, ...o], a) => ({ a: a + B, k: 1, n, x, o: o.map(opt) })),
    ...book(LATER.days, ([n, x, ...o], a) => ({ a: a + B, n, x, o: o.map(opt) })),
    { a: 4, if: 'g', n: 'The old seed', x: 'In the wall of a barn: a clay pot, and in the pot a handful of grain, tied up in hair. The botanist has gone quiet.', o: [['Plant it', { food: 14 }, 'g'], ['Study it', { lore: 13 }, 'l'], ['Give one grain to each neighbour', { moodAll: 2 }, 't']] },
    { a: 4, if: 't', n: 'The line on the old map', x: '{road} is a railway now. The engineers did try to straighten it. It would not go.', o: [['Leave the bend in', { lore: 13 }, 'l'], ['Run the express on it', { mv: 1 }, 't'], ['Put a hotel on the bend', { goods: 14 }, 't']] },
    { a: 4, if: 'm', n: 'The first hammer', x: 'It hangs over the gate of the ironworks: a stone, with a groove in it. At the end of every shift each of them touches it.', o: [['Strike the first rivet with it', { goods: 14 }, 'm'], ['Give it back to the hills', { lore: 13 }, 'l'], ['Carry it before the regiment', { might: 16 }, 'w']] },
    { a: 5, if: 'l', n: 'The missing verse', x: 'A machine has read every book there is, and says that the founding song once had one more verse. It would like permission to hum it.', o: [['Let it hum', { lore: 16 }, 'l'], ['Broadcast it to everyone', { moodAll: 2 }, 't'], ['Learn the harmony', { might: 26 }, 'w']] },
    { a: 5, if: 'w', n: 'The oldest wall', x: 'There is a low bank of earth in the middle of The First City. The shields are strongest just there, and nobody can say why.', o: [['Build the next shield like it', { might: 26 }, 'w'], ['Let children play on it', { lore: 15 }, 'l'], ['Open it up as a garden', { food: 16 }, 'g']] },
    { a: 5, if: 'g', n: 'The first field', x: 'There is one still, on the first world, about the size of a room. {hero} has weeded it by hand all their life.', o: [['Send every world a sack from it', { food: 16 }, 'g'], ['Weed it together', { lore: 15 }, 'l'], ['Plant another, far away', { claimFree: 3 }, 'g']] },
  );
  testing(LATER.test, B);
}
