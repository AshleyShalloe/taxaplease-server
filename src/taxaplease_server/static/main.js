'use strict'

async function getDatabaseVersion() {
    await fetch(`${window.location.origin}/${window.location.pathname}/version`)
        .then(res => res.json())
        .then((data) => new DisplayDatabaseVersion(data))
        .catch(err => { throw err });
}


async function lookupTaxid(inputTaxid) {
    if (!inputTaxid.length) {
        return new TaxidResult({})
    }

    await fetch(`${window.location.origin}/${window.location.pathname}/taxid?id=${inputTaxid}`)
        .then(res => res.json())
        .then((data) => new TaxidResult(data))
        .catch(err => { throw err });

    await getParents(inputTaxid)
}

async function getParents(inputTaxid) {
    if (!inputTaxid.length) {
        return new ParentsResult({})
    }

    await fetch(`${window.location.origin}/${window.location.pathname}/parents?id=${inputTaxid}`)
        .then(res => res.json())
        .then((data) => new ParentsResult(data))
        .catch(err => { throw err });
}


class TaxidResult {
    constructor(resultObj) {
        this.res = resultObj

        var elmsArray = []

        for (var k in this.res) {
            var v = this.res[k]

            var tempElm = document.createElement("div")
            tempElm.classList.add("tag")
            tempElm.innerHTML = `${k}:${v}`
            elmsArray.push(tempElm)
        }

        taxidResultElm.innerHTML = ""
        taxidResultElm.append(...elmsArray)
    }
}

class ParentsResult {
    constructor(resultObj) {
        this.result = resultObj

        parentsResultElm.innerHTML = ""

        try {
            var elmArrayStr = this.result.map((x, i) => `<div class='parentRank'>${x.rank}</div><div class="tag">${'&nbsp;'.repeat(i)}${i ? '╰─ ' : ''}${x.name} (<span class='taxid'>${x.taxid}</span>)</div>`).join("\n")

            parentsResultElm.innerHTML = elmArrayStr
        }
        catch {
            console.error("No parents found for taxid", taxidInputElm.value)
        }
    }
}

class DisplayDatabaseVersion {
    constructor(resultObj) {
        this.res = resultObj
        this.elm = document.createElement("div")

        this.elm.id = "databaseVersion"
        this.elm.innerHTML = `<h3>Version info</h3>`
        this.elm.classList.add("card")

        for (var k in resultObj) {
            var v = resultObj[k]
            this.elm.innerHTML += `<h4>${k}</h4>${v}`
        }

        while (document.getElementById("databaseVersion")) {
            document.getElementById("databaseVersion").remove()
        }

        document.body.append(this.elm)
    }
}

function insertAndLookupTaxid(inputTaxid) {
    taxidInputElm.value = inputTaxid
    lookupTaxid(taxidInputElm.value)
}

function initexampleTaxa() {
    for (var taxon in exampleTaxa) {
        var taxid = exampleTaxa[taxon]
        var tempBtnElm = document.createElement("button")
        tempBtnElm.innerHTML = taxon
        tempBtnElm.setAttribute("onclick", `insertAndLookupTaxid(${taxid})`)
        exampleTaxaElm.append(tempBtnElm)

    }
}

function decorateBackground() {
    var tempElm = document.createElement("div")
    var randomSizePx = Math.floor(500 * Math.random())
    var randomXPosPct = 100 * Math.random()
    var randomYPosPct = 100 * Math.random()
    var randomXOffset = Math.random() * randomSizePx * (Math.random() > 0.5 ? 1 : -1)
    var randomYOffset = Math.random() * randomSizePx * (Math.random() > 0.5 ? 1 : -1)

    tempElm.classList.add("decorationCircle")
    tempElm.style.width = `${randomSizePx}px`
    tempElm.style.height = `${randomSizePx}px`
    tempElm.style.left = `calc(${randomXPosPct}% + ${randomXOffset}px)`
    tempElm.style.bottom = `calc(${randomYPosPct}% + ${randomYOffset}px)`

    document.body.append(tempElm)
}

const taxidInputElm = document.getElementById("taxidInput")
const taxidResultElm = document.getElementById("taxidResult")
const parentsResultElm = document.getElementById("parentsResult")
const exampleTaxaElm = document.getElementById("exampleTaxa")
const exampleTaxa = {
    "Aloe vera": 34199,
    "Wolf": 9612,
    "E. coli": 562,
    "Bowservirus bowser": 2560487,
    "Methanobrevibacter smithii": 2173,
    "A/Catalonia/S1835/2009(H1N1)": 696969,
    "Catacanthus incarnatus": 696896
}

// init
async function init() {
    getDatabaseVersion();
    initexampleTaxa();

    for (var i = 0; i < 100; i++) {
        decorateBackground()
    }
}

init();