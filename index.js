const express = require("express")
const app = express()

const apiWay = require('./src/functions/Init')
const apiFunctions = require("./src/functions/Function")

const env = process.env

const router = {
    btpgestionvehicle: env.btpgestionvehicle,
    btpcustomerregistration: env.btpcustomerregistration,
    btpconsultacliente: env.btpconsultacliente,
    consultaocf: env.consultaocf,
    registroocf: env.registroocf,
    faturacion: env.faturacion,
    gestionpagoconv: env.gestionpagoconv,
    pagoventadependiente: env.pagoventadependiente,
    descargarcertificado: env.descargarcertificado,
    gestionpagodirect: env.gestionpagodirect,
    plafond: env.plafond,
    facturas: env.facturas,
// Begin of change by Anna Santos - 08/06/2026 - PRB0116117    
    bloqueiosistema: env.bloqueiosistema,
    clientemassivo: env.clientemassivo,
    conta: env.conta
// End of change by Anna Santos - 08/06/2026 - PRB0116117 
}

app.use(
    express.urlencoded({
        extended: true
    })
)

app.use(express.json())
const port = process.env.PORT || 3000

app.get("/userVisibility", async (req, res) => {
    const email = req.query.email

    try {
        const data = await apiFunctions.getUserFromVisility(email)
        if (data) {
            res.status(200).json({ values: data })
        } else {
            res.status(200).json({ results: "Not found" })
        }
    } catch (err) {
        res.status(500).json({ value: err })
    }
})

app.get("/user", async (req, res) => {
    const userName = req.query.userName
    console.log(req.query)

    try {
        const data = await apiFunctions.checkUserOnBTP(userName)
        if (data) {
            res.status(200).json({ data: data })
        } else {
            res.status(200).json({ data: "" })
        }
    } catch (err) {
        res.status(500).json({ data: err })
    }
})

app.get("/apps", async (req, res) => {
    debugger
    const userName = req.query.userName
    var token
    if (!userName) {
        token = encodeURIComponent(req.query.ticket)
    }
    const path = req.query.app
    console.log(req.query)
    switch (path) {
        case 'btpgestionvehicle':
            try {
                debugger
                if (!userName) {
                    const resend = await apiWay.initWay(token)
                    console.log(resend)
                    if (resend.code === 200) {
                        res.redirect(router.btpgestionvehicle)
                        break
                    } else {
                        res.status(400).send(`<html>
                                                <center>
                                                    <h3>
                                                        Error : ${resend.code}
                                                    </h3>
                                                    <h4>
                                                        ${resend.message}
                                                    </h4>
                                                </center>
                                              </html>
                                             `)
                        break
                    }
                } else {
                    const resend = await apiWay.initWay(userName)
                    console.log(resend)
                    if (resend.code === 200) {
                        res.redirect(router.btpgestionvehicle)
                        break
                    } else {
                        res.status(400).send(`<html>
                                                <center>
                                                    <h3>
                                                        Error : ${resend.code}
                                                    </h3>
                                                    <h4>
                                                        ${resend.message}
                                                    </h4>
                                                </center>
                                              </html>
                                             `)
                        break
                    }
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'btpcustomerregistration':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.btpcustomerregistration)
                    break
                } else {
                    res.status(400).send(`<html>
                                                <center>
                                                    <h3>
                                                        Error : ${resend.code}
                                                    </h3>
                                                    <h4>
                                                        ${resend.message}
                                                    </h4>
                                                </center>
                                              </html>
                                             `)
                    break
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'btpconsultacliente':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.btpconsultacliente)
                    break
                } else {
                    res.status(400).send(`<html>
                                                <center>
                                                    <h3>
                                                        Error : ${resend.code}
                                                    </h3>
                                                    <h4>
                                                        ${resend.message}
                                                    </h4>
                                                </center>
                                              </html>
                                             `)
                    break                         
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'consultaocf':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.consultaocf)
                    break
                } else {
                    res.status(400).send(`<html>
                                                <center>
                                                    <h3>
                                                        Error : ${resend.code}
                                                    </h3>
                                                    <h4>
                                                        ${resend.message}
                                                    </h4>
                                                </center>
                                              </html>
                                             `)
                    break
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'registroocf':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.registroocf)
                    break
                } else {
                    res.status(400).send(`<html>
                                                <center>
                                                    <h3>
                                                        Error : ${resend.code}
                                                    </h3>
                                                    <h4>
                                                        ${resend.message}
                                                    </h4>
                                                </center>
                                              </html>
                                             `)
                    break
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'faturacion':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.faturacion)
                    break
                } else {
                    res.status(400).send(`<html>
                                                <center>
                                                    <h3>
                                                        Error : ${resend.code}
                                                    </h3>
                                                    <h4>
                                                        ${resend.message}
                                                    </h4>
                                                </center>
                                              </html>
                                             `)
                    break
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'gestionpagoconv':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.gestionpagoconv)
                    break
                } else {
                    res.status(400).send(`<html>
                                                <center>
                                                    <h3>
                                                        Error : ${resend.code}
                                                    </h3>
                                                    <h4>
                                                        ${resend.message}
                                                    </h4>
                                                </center>
                                              </html>
                                             `)
                    break
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'pagoventadependiente':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.pagoventadependiente)
                } else {
                    res.status(400).send(`<html>
                                                <center>
                                                    <h3>
                                                        Error : ${resend.code}
                                                    </h3>
                                                    <h4>
                                                        ${resend.message}
                                                    </h4>
                                                </center>
                                              </html>
                                             `)
                    break
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'descargarcertificado':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.descargarcertificado)
                    break
                } else {
                    res.status(400).send(`<html>
                                                <center>
                                                    <h3>
                                                        Error : ${resend.code}
                                                    </h3>
                                                    <h4>
                                                        ${resend.message}
                                                    </h4>
                                                </center>
                                              </html>
                                             `)
                    break
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'gestionpagodirect':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.gestionpagodirect)
                    break
                } else {
                    res.status(400).send(`<html>
                                                <center>
                                                    <h3>
                                                        Error : ${resend.code}
                                                    </h3>
                                                    <h4>
                                                        ${resend.message}
                                                    </h4>
                                                </center>
                                              </html>
                                             `)
                    break
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'plafond':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.plafond)
                    break
                } else {
                    res.status(400).send(`<html>
                                                <center>
                                                    <h3>
                                                        Error : ${resend.code}
                                                    </h3>
                                                    <h4>
                                                        ${resend.message}
                                                    </h4>
                                                </center>
                                              </html>
                                             `)
                    break
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'facturas':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.facturas)
                    break
                } else {
                    res.status(400).send(`<html>
                                                <center>
                                                    <h3>
                                                        Error : ${resend.code}
                                                    </h3>
                                                    <h4>
                                                        ${resend.message}
                                                    </h4>
                                                </center>
                                              </html>
                                             `)
                    break
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'conta':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.conta)
                    break
                } else {
                    res.status(400).send(`<html>
                                                    <center>
                                                        <h3>
                                                            Error : ${resend.code}
                                                        </h3>
                                                        <h4>
                                                            ${resend.message}
                                                        </h4>
                                                    </center>
                                                  </html>
                                                 `)
                    break
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'clientemassivo':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.clientemassivo)
                    break
                } else {
                    res.status(400).send(`<html>
                                                        <center>
                                                            <h3>
                                                                Error : ${resend.code}
                                                            </h3>
                                                            <h4>
                                                                ${resend.message}
                                                            </h4>
                                                        </center>
                                                      </html>
                                                     `)
                    break
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
        case 'bloqueiosistema':
            try {
                const resend = await apiWay.initWay(token)
                if (resend.code === 200) {
                    res.redirect(router.bloqueiosistema)
                    break
                } else {
                    res.status(400).send(`<html>
                                                    <center>
                                                        <h3>
                                                            Error : ${resend.code}
                                                        </h3>
                                                        <h4>
                                                            ${resend.message}
                                                        </h4>
                                                    </center>
                                                  </html>
                                                 `)
                    break
                }
            } catch (err) {
                res.status(500).json({ error: err })
                break
            }
    }
})

app.listen(port, () => {
    console.log(`App listen at port ${port}.`)
})