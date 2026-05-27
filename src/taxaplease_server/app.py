from flask import Flask, request, jsonify, render_template
from pathlib import Path
from taxaplease import TaxaPlease
from taxaplease.taxaplease import __version__ as tpVersion

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("main.html")


@app.route("/taxid")
def query_taxid():
    res = request.args.get("id")

    try:
        res = int(res)
    except:
        return jsonify({})

    tp = TaxaPlease()

    rec = tp.get_record(res)

    ## add in extra stuff
    if tp.isArchaea(res):
        rec["type"] = "Archaea"
    elif tp.isBacteria(res):
        rec["type"] = "Bacteria"
    elif tp.isEukaryote(res):
        rec["type"] = "Eukaryote"
    elif tp.isVirus(res):
        rec["type"] = "Virus"
        rec["baltimore"] = tp.get_baltimore_classification(res)
        if tp.isPhage(res):
            rec["isPhage"] = "true"

    if not rec:
        rec = tp.checkTaxidStatus(res)

    return jsonify(rec)


@app.route("/parents")
def query_parents():
    res = request.args.get("id")

    try:
        res = int(res)
    except:
        return jsonify({})

    tp = TaxaPlease()

    rec = [
        tp.get_record(x)
        for x in reversed(tp.get_all_parent_taxids(res, includeSelf=True))
    ]

    return jsonify(rec)

@app.route("/version")
def query_db_url():
    tp = TaxaPlease()
    
    res = {
        "taxaPlease version": tpVersion,
        "Database URL": tp.get_current_taxonomy_url_from_database()
    }

    return jsonify(res)