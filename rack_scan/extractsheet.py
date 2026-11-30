from shire.models import DNA_EXTRACTS

def combineScanAndExtractsheet(extractSheet, scan):

    sql = """select E.EXTRACTION_METHOD, D.POSITION, ROW, [COLUMN], E.LABNO, E.TUBE, TUBE_BARCODE, RACK_BARCODE from DNA_EXTRACTS E
            LEFT JOIN DNA_EXTRACTSHEET_DET D on E.LABNO = D.LABNO and E.TUBE = D.TUBE
            LEFT JOIN LINQ_FORMATS L on D.POSITION = L.POSITION_ID and E.EXTRACTION_METHOD = L.EXTRACTION_METHOD
            where EXTRACT_SHEET = %s
            ORDER BY POSITION
        """
    extractSheetList = list(DNA_EXTRACTS.objects.raw(sql, [extractSheet]))

    barcodes = sorted(scan["tubeBarcode"], key=lambda t: (t["column"], t["row"]))

    for sample in extractSheetList:
        sample.TUBE_BARCODE = barcodes[sample.POSITION - 1]["barcode"]


    return extractSheetList
