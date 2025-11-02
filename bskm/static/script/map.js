var map, pathLine, finishMarker, startMarker;
var markers = {};
var entries = null;
var autoUpdateTimeout;

function loadLocations() {
	if (entries == null) {
		return loadEntries();
	}
	document.getElementById("updateIcon").style.display = "block";
	xmlhttp = new XMLHttpRequest();
	xmlhttp.onreadystatechange = function() {
		if (xmlhttp.readyState == 4 && xmlhttp.status == 200) {
			var xmlLocations = xmlhttp.responseText;
			var locations = JSON.parse(xmlLocations);
			for (var key in locations) {
				if (locations.hasOwnProperty(key)) {
					var location = locations[key];
					if (markers.hasOwnProperty(key)) {
						markers[key]["markerWithLabel"].setPosition(
							{lat: location["lat"] * 1, lng: location["lon"] * 1}
						);
					} else {
						var entry = entries[key];
						var labelText = html(entry['first_name']) + ' ' + html(entry['last_name']);
						if (entry['first_name2'] != null)
							labelText += ' und ' + html(entry['first_name2']) + ' ' + html(entry['last_name2']);
						var infoText = labelText + '<br />'
							+ html(entry['club']) + '<br />'
							+ entryRename('class', html(entry['entry_class']))
							+ entryRename('gender', html(entry['entry_gender']))
							+ ' (' + entryRename('type', html(entry['entry_type'])) + ')';
						var marker = {
							markerWithLabel: new MarkerWithLabel({
								position: {lat: location["lat"] * 1, lng: location["lon"] * 1},
								icon: "/img/marker_icons/marker_" + "original" + ".png",
								labelContent: labelText,
								labelAnchor: new google.maps.Point(0, 0),
								labelClass: "label",
								labelStyle: {opacity: 1.0},
								title: key
							}),
							infoWindow: new google.maps.InfoWindow({
								content: infoText,
								maxWidth: 800,
							}),
							timestamp: 0
						};
						google.maps.event.addListener(marker["markerWithLabel"], "click", (function (marker) {
							return function() {
								marker["infoWindow"].open(map, marker["markerWithLabel"]);
							}
						})(marker));
						marker["markerWithLabel"].setMap(map);
						markers[key] = marker;
					}
				}
			}
			setTimeout(function() {document.getElementById("updateIcon").style.display = "none";}, 1000);
		}
	}
	xmlhttp.open("GET", "/api/locations/", true);
	xmlhttp.send();
}

function loadEntries() {
	xmlhttp = new XMLHttpRequest();
	xmlhttp.onreadystatechange = function() {
		if (xmlhttp.readyState == 4 && xmlhttp.status == 200) {
			var xmlLocations = xmlhttp.responseText;
			entries = JSON.parse(xmlLocations);
			loadLocations();
		}
	}
	xmlhttp.open("GET", "/api/entries/", true);
	xmlhttp.send();
}

function autoUpdate() {
	loadLocations();
	if (document.getElementById("toggleAutoUpdateSwitch").checked) {
		clearTimeout(autoUpdateTimeout);
		autoUpdateTimeout = setTimeout("autoUpdate()", 5000);
	}
}

function html(str) {
	if (typeof(str) == "string") {
		str = str.replace(/&/g, "&amp;");
		str = str.replace(/"/g, "&quot;");
		str = str.replace(/'/g, "&#039;");
		str = str.replace(/</g, "&lt;");
		str = str.replace(/>/g, "&gt;");
	}
	return str;
 }
 
 function entryRename(type, data) {
	switch (type) {
		case 'class':
			return data.charAt(0).toUpperCase() + data.slice(1);
			break;
		case 'type':
			switch (data) {
				case 'w': return "Wanderboot/Seekajak"; break;
				case 'a': return "Abfahrtsboot"; break;
				case 'r': return "Renn-/Marathonboot"; break;
				case 's': return "Stand Up"; break;
				default: return "Unbekannt";
			}
			break;
		case 'gender':
			switch (data) {
				case 'w': return "Damen"; break;
				case 'm': return "Herren"; break;
				case 'x': return "Mixed"; break;
				default: return "Unbekannt";
			}
	}
}

function toggleAutoUpdate(cb) {
	if (cb.checked) {
		autoUpdateTimeout = setTimeout("autoUpdate()", 5000);
	} else {
		if(typeof autoUpdateTimeout !== "undefined"){
			clearTimeout(autoUpdateTimeout);
		}
	}
}

function togglePath(cb) {
	if (cb.checked) {
		pathLine.setMap(map);
		finishMarker.setMap(map);
		startMarker.setMap(map);
	} else {
		pathLine.setMap(null);
		finishMarker.setMap(null);
		startMarker.setMap(null);
	}
}

function initialize() {
	var mapOptions = {
		zoom: 13,
		center: {lat: 52.2689, lng: 10.5268}
	}
	map = new google.maps.Map(document.getElementById('map-canvas'), mapOptions);
	finishMarker = new google.maps.Marker({
		position: {lat: 52.331989, lng: 10.5110514},
		title: 'Ziel',
		icon: '/img/finish_icon.png'
	});
	startMarker = new google.maps.Marker({
		position: {lat: 52.2234422, lng: 10.5110461},
		title: 'Start',
		icon: '/img/finish_icon.png'
	});
	var pathCoordinates = [ //source: https://www.google.com/maps/d/viewer?mid=zYDriDsKNntA.kEgyb_FyFfRU
		{lng: 10.5109925, lat: 52.2234291}, {lng: 10.5180251, lat: 52.2345152}, {lng: 10.518178, lat: 52.2346203}, {lng: 10.5184811, lat: 52.2345743}, {lng: 10.5185911, lat: 52.234484}, {lng: 10.5186447, lat: 52.2344659}, {lng: 10.5191570, lat: 52.2344676}, {lng: 10.5197256, lat: 52.2344281}, {lng: 10.5199348, lat: 52.2342803}, {lng: 10.5199938, lat: 52.2341341}, {lng: 10.5201575, lat: 52.2340651}, {lng: 10.5203372, lat: 52.2340717}, {lng: 10.5206108, lat: 52.2341686}, {lng: 10.521115, lat: 52.2343181}, {lng: 10.5213725, lat: 52.2346269}, {lng: 10.5208682, lat: 52.235008}, {lng: 10.5207288, lat: 52.2353891}, {lng: 10.5212116, lat: 52.2359279}, {lng: 10.5218446, lat: 52.2362892}, {lng: 10.5229175, lat: 52.2367229}, {lng: 10.5237328, lat: 52.2374325}, {lng: 10.5250847, lat: 52.2376953}, {lng: 10.5257499, lat: 52.2380895}, {lng: 10.525664, lat: 52.238418}, {lng: 10.5252563, lat: 52.2394035}, {lng: 10.5245268, lat: 52.2407043}, {lng: 10.5237328, lat: 52.2424519}, {lng: 10.5228745, lat: 52.2432139}, {lng: 10.5225956, lat: 52.243884}, {lng: 10.5220806, lat: 52.2453292}, {lng: 10.5220162, lat: 52.2459040}, {lng: 10.521748, lat: 52.2463704}, {lng: 10.5216729, lat: 52.2473918}, {lng: 10.5215442, lat: 52.2481801}, {lng: 10.521952, lat: 52.2484954}, {lng: 10.5228745, lat: 52.2485479}, {lng: 10.5240762, lat: 52.2486267}, {lng: 10.524441, lat: 52.2488106}, {lng: 10.5245912, lat: 52.2490471}, {lng: 10.5245053, lat: 52.2494675}, {lng: 10.5240548, lat: 52.2496383}, {lng: 10.5235612, lat: 52.2496514}, {lng: 10.5228316, lat: 52.2499142}, {lng: 10.52266, lat: 52.2502557}, {lng: 10.5231749, lat: 52.2507024}, {lng: 10.5236899, lat: 52.2512541}, {lng: 10.523529, lat: 52.2518255}, {lng: 10.5229926, lat: 52.2521211}, {lng: 10.5215871, lat: 52.2523904}, {lng: 10.5206429, lat: 52.2526925}, {lng: 10.5203747, lat: 52.2531654}, {lng: 10.5203211, lat: 52.2539667}, {lng: 10.5208897, lat: 52.2549124}, {lng: 10.520997, lat: 52.2557925}, {lng: 10.5204391, lat: 52.257014}, {lng: 10.520482, lat: 52.2581633}, {lng: 10.5207931, lat: 52.2588397}, {lng: 10.5206537, lat: 52.2590958}, {lng: 10.5201494, lat: 52.2592534}, {lng: 10.5194199, lat: 52.2594307}, {lng: 10.5186045, lat: 52.2594307}, {lng: 10.5177891, lat: 52.2592994}, {lng: 10.5172204, lat: 52.2590761}, {lng: 10.5170382, lat: 52.2584457}, {lng: 10.5165017, lat: 52.2581173}, {lng: 10.5138839, lat: 52.257546}, {lng: 10.5130578, lat: 52.2575328}, {lng: 10.5123818, lat: 52.258623}, {lng: 10.5116952, lat: 52.2594898}, {lng: 10.5111587, lat: 52.2597131}, {lng: 10.5099786, lat: 52.2601859}, {lng: 10.5095923, lat: 52.2606982}, {lng: 10.5097855, lat: 52.2616832}, {lng: 10.5101932, lat: 52.262353}, {lng: 10.5099786, lat: 52.2629965}, {lng: 10.5093778, lat: 52.2636662}, {lng: 10.509013, lat: 52.2644017}, {lng: 10.5094207, lat: 52.2650189}, {lng: 10.5094421, lat: 52.2655704}, {lng: 10.5090774, lat: 52.2660563}, {lng: 10.5093563, lat: 52.2663452}, {lng: 10.5105365, lat: 52.2666998}, {lng: 10.5109227, lat: 52.2672119}, {lng: 10.511325, lat: 52.2677535}, {lng: 10.5119634, lat: 52.2679834}, {lng: 10.5130041, lat: 52.2682756}, {lng: 10.5141628, lat: 52.2687746}, {lng: 10.5150426, lat: 52.269871}, {lng: 10.5157078, lat: 52.2704553}, {lng: 10.5158794, lat: 52.2710347}, {lng: 10.5158365, lat: 52.2716403}, {lng: 10.5159223, lat: 52.2727449}, {lng: 10.5151015, lat: 52.2730091}, {lng: 10.5141923, lat: 52.2733357}, {lng: 10.513444, lat: 52.273833}, {lng: 10.5123175, lat: 52.2770202}, {lng: 10.5126742, lat: 52.2780261}, {lng: 10.5126125, lat: 52.279019}, {lng: 10.512575, lat: 52.2810112}, {lng: 10.5121726, lat: 52.2816314}, {lng: 10.5123228, lat: 52.2823304}, {lng: 10.512575, lat: 52.2852118}, {lng: 10.5119849, lat: 52.2859862}, {lng: 10.5109442, lat: 52.2862619}, {lng: 10.5075968, lat: 52.2862619}, {lng: 10.5065239, lat: 52.2865868}, {lng: 10.5042065, lat: 52.2865573}, {lng: 10.5022753, lat: 52.2869806}, {lng: 10.5004728, lat: 52.287522}, {lng: 10.4998505, lat: 52.2885851}, {lng: 10.4987562, lat: 52.2895695}, {lng: 10.4986274, lat: 52.2903504}, {lng: 10.4991531, lat: 52.2914036}, {lng: 10.4998451, lat: 52.2920878}, {lng: 10.5007947, lat: 52.2923782}, {lng: 10.5024255, lat: 52.2922863}, {lng: 10.5032516, lat: 52.2922207}, {lng: 10.5036486, lat: 52.2925094}, {lng: 10.5033696, lat: 52.2930409}, {lng: 10.501653, lat: 52.2934248}, {lng: 10.4996789, lat: 52.2935068}, {lng: 10.4992873, lat: 52.2937561}, {lng: 10.4992819, lat: 52.2941236}, {lng: 10.4997862, lat: 52.2944518}, {lng: 10.5004942, lat: 52.2944649}, {lng: 10.5011379, lat: 52.2944648}, {lng: 10.5019104, lat: 52.2950816}, {lng: 10.5018567, lat: 52.295705}, {lng: 10.5010682, lat: 52.2959051}, {lng: 10.4995903, lat: 52.2958871}, {lng: 10.4986797, lat: 52.2961537}, {lng: 10.4986428, lat: 52.2963919}, {lng: 10.4993646, lat: 52.2967867}, {lng: 10.4997861, lat: 52.2972142}, {lng: 10.4993248, lat: 52.2976308}, {lng: 10.4986435, lat: 52.2977735}, {lng: 10.4985389, lat: 52.2981073}, {lng: 10.4988192, lat: 52.2983529}, {lng: 10.4983485, lat: 52.2987823}, {lng: 10.4956127, lat: 52.299422}, {lng: 10.4951084, lat: 52.2997861}, {lng: 10.4956984, lat: 52.3001109}, {lng: 10.4965621, lat: 52.3001552}, {lng: 10.4973802, lat: 52.2999411}, {lng: 10.4980252, lat: 52.3001753}, {lng: 10.4984122, lat: 52.3007253}, {lng: 10.4982945, lat: 52.301604}, {lng: 10.4978627, lat: 52.3017416}, {lng: 10.4971949, lat: 52.3016956}, {lng: 10.4968679, lat: 52.3019053}, {lng: 10.4971897, lat: 52.3025811}, {lng: 10.4976725, lat: 52.3028796}, {lng: 10.4980105, lat: 52.3033634}, {lng: 10.4985121, lat: 52.3033561}, {lng: 10.4985054, lat: 52.3027029}, {lng: 10.4987059, lat: 52.3023828}, {lng: 10.4993748, lat: 52.3024000}, {lng: 10.5002671, lat: 52.3026709}, {lng: 10.5007026, lat: 52.3032263}, {lng: 10.5008162, lat: 52.3037948}, {lng: 10.5001081, lat: 52.3045689}, {lng: 10.4993463, lat: 52.3049756}, {lng: 10.4989868, lat: 52.3059727}, {lng: 10.4985603, lat: 52.3063467}, {lng: 10.4983142, lat: 52.306614}, {lng: 10.4974459, lat: 52.3067239}, {lng: 10.49632, lat: 52.3067878}, {lng: 10.4955639, lat: 52.306577}, {lng: 10.4952396, lat: 52.3062421}, {lng: 10.4952383, lat: 52.3057072}, {lng: 10.4946363, lat: 52.3053167}, {lng: 10.4936573, lat: 52.3053478}, {lng: 10.4928928, lat: 52.305602}, {lng: 10.4925106, lat: 52.3059751}, {lng: 10.4923859, lat: 52.3068074}, {lng: 10.4914283, lat: 52.3070157}, {lng: 10.4908141, lat: 52.3066565}, {lng: 10.4903246, lat: 52.305611}, {lng: 10.4905948, lat: 52.304793}, {lng: 10.4905647, lat: 52.3044605}, {lng: 10.4902361, lat: 52.3042973}, {lng: 10.4895428, lat: 52.3042916}, {lng: 10.4895058, lat: 52.3041162}, {lng: 10.4896189, lat: 52.3039802}, {lng: 10.4904461, lat: 52.3032358}, {lng: 10.4917989, lat: 52.3028194}, {lng: 10.4922291, lat: 52.3025211}, {lng: 10.4920379, lat: 52.3023313}, {lng: 10.4909768, lat: 52.3020658}, {lng: 10.490774, lat: 52.3018003}, {lng: 10.4903676, lat: 52.3012957}, {lng: 10.4894677, lat: 52.3011717}, {lng: 10.4891056, lat: 52.3014485}, {lng: 10.4884243, lat: 52.3014116}, {lng: 10.4871905, lat: 52.3015347}, {lng: 10.4856455, lat: 52.3020448}, {lng: 10.4849803, lat: 52.3020694}, {lng: 10.4848622, lat: 52.3018955}, {lng: 10.4852505, lat: 52.3016001}, {lng: 10.4852622, lat: 52.3010522}, {lng: 10.4846517, lat: 52.3007404}, {lng: 10.4840099, lat: 52.3008124}, {lng: 10.483454, lat: 52.3010156}, {lng: 10.4829257, lat: 52.3009098}, {lng: 10.4826165, lat: 52.3007144}, {lng: 10.4825435, lat: 52.300414}, {lng: 10.4820325, lat: 52.3000363}, {lng: 10.481307, lat: 52.299908}, {lng: 10.4806459, lat: 52.3001733}, {lng: 10.480646, lat: 52.3007769}, {lng: 10.4812146, lat: 52.3011574}, {lng: 10.4818316, lat: 52.3012886}, {lng: 10.4820113, lat: 52.3015314}, {lng: 10.4814681, lat: 52.3017709}, {lng: 10.4809712, lat: 52.3026713}, {lng: 10.4797357, lat: 52.3028854}, {lng: 10.477914, lat: 52.3029061}, {lng: 10.476822, lat: 52.3027299}, {lng: 10.4754187, lat: 52.3035707}, {lng: 10.4754209, lat: 52.3037554}, {lng: 10.4770249, lat: 52.3042605}, {lng: 10.4766146, lat: 52.3047755}, {lng: 10.4759588, lat: 52.3050527}, {lng: 10.4749979, lat: 52.3044106}, {lng: 10.4742384, lat: 52.3043454}, {lng: 10.4735476, lat: 52.3047655}, {lng: 10.4737493, lat: 52.3056709}, {lng: 10.4745905, lat: 52.3063007}, {lng: 10.4762578, lat: 52.3068321}, {lng: 10.4767259, lat: 52.3073725}, {lng: 10.4768077, lat: 52.308149}, {lng: 10.4770397, lat: 52.3089518}, {lng: 10.4767266, lat: 52.3093138}, {lng: 10.4761559, lat: 52.3096496}, {lng: 10.4752935, lat: 52.3096618}, {lng: 10.4747228, lat: 52.3092613}, {lng: 10.4744483, lat: 52.3086674}, {lng: 10.4740427, lat: 52.3085279}, {lng: 10.4740438, lat: 52.3082483}, {lng: 10.4744092, lat: 52.3078067}, {lng: 10.4743558, lat: 52.307212}, {lng: 10.4736372, lat: 52.3068272}, {lng: 10.4731149, lat: 52.3070039}, {lng: 10.4727428, lat: 52.3072987}, {lng: 10.4719522, lat: 52.3083085}, {lng: 10.4724193, lat: 52.3093563}, {lng: 10.4719208, lat: 52.3096433}, {lng: 10.4712243, lat: 52.3094824}, {lng: 10.4705063, lat: 52.3090527}, {lng: 10.4698312, lat: 52.3083343}, {lng: 10.4692949, lat: 52.307862}, {lng: 10.4688121, lat: 52.3079112}, {lng: 10.4683723, lat: 52.308131}, {lng: 10.4674603, lat: 52.3090969}, {lng: 10.4668703, lat: 52.3101546}, {lng: 10.4662372, lat: 52.3104211}, {lng: 10.4653896, lat: 52.3105433}, {lng: 10.4646815, lat: 52.3107507}, {lng: 10.4640592, lat: 52.3111025}, {lng: 10.4638741, lat: 52.3112714}, {lng: 10.4635495, lat: 52.3112582}, {lng: 10.4635039, lat: 52.3110418}, {lng: 10.4626617, lat: 52.3113894}, {lng: 10.4625786, lat: 52.3116338}, {lng: 10.4625679, lat: 52.3116764}, {lng: 10.4634503, lat: 52.311801}, {lng: 10.4730928, lat: 52.3131883}, {lng: 10.4798305, lat: 52.3152084}, {lng: 10.4857099, lat: 52.3180679}, {lng: 10.4928124, lat: 52.3220421}, {lng: 10.5033482, lat: 52.3281796}, {lng: 10.5109978, lat: 52.3319759}
	];
	pathLine = new google.maps.Polyline({
		path: pathCoordinates,
		geodesic: true,
		strokeColor: '#FF0000',
		strokeOpacity: 1.0,
		stokeWeight: 2
	});
	if (document.getElementById('togglePathSwitch').checked) {
		pathLine.setMap(map);
		finishMarker.setMap(map);
		startMarker.setMap(map);
	}
	setTimeout("loadLocations()",500); // wait .5 seconds for the browser to calm down before loading the locations
	toggleAutoUpdate(document.getElementById("toggleAutoUpdateSwitch"));
}

google.maps.event.addDomListener(window, 'load', function() {setTimeout(initialize, 500)});
